"use strict";
const crypto = require("crypto");
const DB = require("../models");
const cache = require("../utils/cache");
const AppError = require("../utils/appError");
const catchAsync = require("../utils/catchAsync");
const Files = require("./File");
const { runInTransaction } = require("../utils/transaction");
const { throwIfUploadFailed } = require("../utils/upload");
const { serializeFiles, findFileUrl } = require("../utils/fileDto");
const { TESTIMONIALS_ALL_KEY, TESTIMONIALS_TTL } = require("../constants/cache");
const { canUseAdminPrivilege } = require("./auth");
const { isDbUnavailableError } = require("../utils/dbUnavailable");

const { Testimonial, File } = DB.models;

function formatTestimonial(row) {
  const plain = row.get ? row.get({ plain: true }) : row;
  const files = serializeFiles(plain.files || []);
  return {
    id: plain.slug || String(plain.id),
    dbId: plain.id,
    slug: plain.slug,
    name: plain.name,
    caseLabel: plain.caseLabel,
    caseTitle: plain.caseLabel,
    quote: plain.quote,
    rating: Number(plain.rating || 5),
    active: Boolean(plain.active),
    isActive: Boolean(plain.active),
    sort: Number(plain.sort || 0),
    avatar: findFileUrl(plain.files || [], "testimonial_img") || "",
    files,
  };
}

exports.listTestimonials = catchAsync(async (req, res) => {
  const includeInactive = req.query.includeInactive === "true" && canUseAdminPrivilege(req);
  if (!includeInactive) {
    const cached = await cache.get(TESTIMONIALS_ALL_KEY);
    if (cached) {
      return res.status(200).json({ status: "success", fromCache: true, testimonials: cached });
    }
  }
  const where = includeInactive ? {} : { active: true };
  try {
    const rows = await Testimonial.findAll({
      where,
      include: [{ model: File, as: "files" }],
      order: [["sort", "ASC"], ["id", "ASC"]],
    });
    const testimonials = rows.map(formatTestimonial);
    if (!includeInactive) {
      await cache.set(TESTIMONIALS_ALL_KEY, testimonials, TESTIMONIALS_TTL);
    }
    return res.status(200).json({ status: "success", fromCache: false, testimonials });
  } catch (err) {
    if (!includeInactive && isDbUnavailableError(err)) {
      return res.status(200).json({ status: "success", degraded: true, fromCache: false, testimonials: [] });
    }
    throw err;
  }
});

exports.submitPublicTestimonial = catchAsync(async (req, res) => {
  const body = req.body || {};
  const name = String(body.name || "").trim();
  const quote = String(body.quote || "").trim();
  const caseLabel = String(body.caseLabel || body.caseTitle || "").trim();
  if (!name || name.length < 2) {
    throw new AppError("Խնդրում ենք մուտքագրել Ձեր անունը", 400);
  }
  if (!quote || quote.length < 10) {
    throw new AppError("Խնդրում ենք գրել առնվազն 10 նիշ կարծիք", 400);
  }
  if (quote.length > 180) {
    throw new AppError("Կարծիքը չափազանց երկար է (առավելագույնը 180 նիշ)", 400);
  }

  const slug = `review-${Date.now()}-${crypto.randomBytes(3).toString("hex")}`;
  const created = await Testimonial.create({
    slug,
    name: name.slice(0, 35),
    caseLabel: (caseLabel || "Պացիենտ").slice(0, 40),
    quote,
    rating: Math.min(Math.max(Number(body.rating) || 5, 1), 5),
    active: false,
    sort: 0,
  });

  res.status(201).json({
    status: "success",
    message: "Ձեր կարծիքը ուղարկվեց և կհրապարակվի ադմինիստրատորի հաստատումից հետո",
    testimonial: formatTestimonial(created),
  });
});

exports.createTestimonial = catchAsync(async (req, res) => {
  const body = req.body || {};
  const name = String(body.name || "").trim();
  const quote = String(body.quote || "").trim();
  if (!name || !quote) {
    throw new AppError("Name and quote are required", 400);
  }
  const slug = String(body.slug || body.id || `test-${crypto.randomBytes(4).toString("hex")}`)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "")
    .slice(0, 80);

  const created = await runInTransaction(async (t) => {
    const rawActive = body.active !== undefined ? body.active : body.isActive;
    const row = await Testimonial.create(
      {
        slug: slug || `test-${Date.now()}`,
        name: name.slice(0, 120),
        caseLabel: String(body.caseLabel ?? body.caseTitle ?? "").trim().slice(0, 160),
        quote,
        rating: Math.min(Math.max(Number(body.rating) || 5, 1), 5),
        active: rawActive !== false && rawActive !== "false",
        sort: Number(body.sort) || 0,
      },
      { transaction: t },
    );

    if (req.files?.testimonial_img) {
      row.files = [];
      const uploaded = await new Files(row, req.files.testimonial_img, { transaction: t }).add("testimonial_img");
      throwIfUploadFailed(uploaded, "Failed to upload testimonial avatar");
      await File.create({ ...uploaded.table, row_id: row.id }, { transaction: t });
    }

    await t.commit();
    return Testimonial.findByPk(row.id, { include: [{ model: File, as: "files" }] });
  });

  await cache.del(TESTIMONIALS_ALL_KEY);
  res.status(201).json({ status: "success", testimonial: formatTestimonial(created) });
});

exports.updateTestimonial = catchAsync(async (req, res) => {
  const key = String(req.params.id || "").trim();
  const updated = await runInTransaction(async (t) => {
    const row = await Testimonial.findOne({
      where: /^\d+$/.test(key) ? { id: Number(key) } : { slug: key },
      include: [{ model: File, as: "files" }],
      transaction: t,
    });
    if (!row) throw new AppError("Testimonial not found", 404);

    const body = req.body || {};
    const fields = {};
    if (typeof body.name === "string" && body.name.trim()) fields.name = body.name.trim().slice(0, 120);
    const rawCaseLabel = body.caseLabel !== undefined ? body.caseLabel : body.caseTitle;
    if (typeof rawCaseLabel === "string") fields.caseLabel = rawCaseLabel.trim().slice(0, 160);
    if (typeof body.quote === "string" && body.quote.trim()) fields.quote = body.quote.trim();
    if (body.rating !== undefined) fields.rating = Math.min(Math.max(Number(body.rating) || 5, 1), 5);
    const rawActive = body.active !== undefined ? body.active : body.isActive;
    if (rawActive !== undefined) fields.active = rawActive === true || rawActive === "true";
    if (body.sort !== undefined) fields.sort = Number(body.sort) || 0;

    if (req.files?.testimonial_img) {
      const uploaded = await new Files(row, req.files.testimonial_img, { transaction: t }).replace("testimonial_img");
      throwIfUploadFailed(uploaded, "Failed to upload testimonial avatar");
      await File.create({ ...uploaded.table, row_id: row.id }, { transaction: t });
    }

    await row.update(fields, { transaction: t });
    await t.commit();
    return Testimonial.findByPk(row.id, { include: [{ model: File, as: "files" }] });
  });

  await cache.del(TESTIMONIALS_ALL_KEY);
  res.status(200).json({ status: "success", testimonial: formatTestimonial(updated) });
});

exports.deleteTestimonial = catchAsync(async (req, res) => {
  const key = String(req.params.id || "").trim();
  await runInTransaction(async (t) => {
    const row = await Testimonial.findOne({
      where: /^\d+$/.test(key) ? { id: Number(key) } : { slug: key },
      include: [{ model: File, as: "files" }],
      transaction: t,
    });
    if (!row) throw new AppError("Testimonial not found", 404);
    for (const f of row.files || []) {
      await f.destroy({ transaction: t });
    }
    await row.destroy({ transaction: t });
    await t.commit();
  });
  await cache.del(TESTIMONIALS_ALL_KEY);
  res.status(200).json({ status: "success" });
});
