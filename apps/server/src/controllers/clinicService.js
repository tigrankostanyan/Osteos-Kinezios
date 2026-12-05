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
const { SERVICES_ALL_KEY, SERVICES_TTL } = require("../constants/cache");
const { canUseAdminPrivilege } = require("./auth");
const { isDbUnavailableError } = require("../utils/dbUnavailable");

const { ClinicService, File } = DB.models;

function formatService(row) {
  const plain = row.get ? row.get({ plain: true }) : row;
  const files = serializeFiles(plain.files || []);
  return {
    id: plain.slug || String(plain.id),
    dbId: plain.id,
    slug: plain.slug,
    iconName: plain.iconName,
    title: plain.title,
    description: plain.description,
    badge: plain.badge || "",
    price: plain.price,
    duration: plain.duration,
    patientsCount: Number(plain.patientsCount || 0),
    specialistName: plain.specialistName || "",
    status: plain.status || "ongoing",
    active: Boolean(plain.active),
    sort: Number(plain.sort || 0),
    image: findFileUrl(plain.files || [], "service_img") || "",
    files,
  };
}

exports.listServices = catchAsync(async (req, res) => {
  const includeInactive = req.query.includeInactive === "true" && canUseAdminPrivilege(req);
  if (!includeInactive) {
    const cached = await cache.get(SERVICES_ALL_KEY);
    if (cached) {
      return res.status(200).json({ status: "success", fromCache: true, services: cached });
    }
  }
  const where = includeInactive ? {} : { active: true };
  try {
    const rows = await ClinicService.findAll({
      where,
      include: [{ model: File, as: "files" }],
      order: [["sort", "ASC"], ["id", "ASC"]],
    });
    const services = rows.map(formatService);
    if (!includeInactive) {
      await cache.set(SERVICES_ALL_KEY, services, SERVICES_TTL);
    }
    return res.status(200).json({ status: "success", fromCache: false, services });
  } catch (err) {
    if (!includeInactive && isDbUnavailableError(err)) {
      return res.status(200).json({ status: "success", degraded: true, fromCache: false, services: [] });
    }
    throw err;
  }
});

exports.createService = catchAsync(async (req, res) => {
  const body = req.body || {};
  const title = String(body.title || "").trim();
  const description = String(body.description || "").trim();
  if (!title || !description) {
    throw new AppError("Title and description are required", 400);
  }
  const slug = String(body.slug || body.id || `srv-${crypto.randomBytes(4).toString("hex")}`)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "")
    .slice(0, 80);

  const created = await runInTransaction(async (t) => {
    const row = await ClinicService.create(
      {
        slug: slug || `srv-${Date.now()}`,
        iconName: String(body.iconName || "Activity").slice(0, 60),
        title: title.slice(0, 180),
        description,
        badge: body.badge ? String(body.badge).slice(0, 100) : "",
        price: String(body.price || "15,000 ֏").slice(0, 60),
        duration: String(body.duration || "1ժ 00ր").slice(0, 60),
        patientsCount: Number(body.patientsCount) || 0,
        specialistName: String(body.specialistName || "").slice(0, 120),
        status: ["ongoing", "completed", "upcoming"].includes(body.status) ? body.status : "ongoing",
        active: body.active !== false && body.active !== "false",
        sort: Number(body.sort) || 0,
      },
      { transaction: t },
    );

    if (req.files?.service_img) {
      row.files = [];
      const uploaded = await new Files(row, req.files.service_img, { transaction: t }).add("service_img");
      throwIfUploadFailed(uploaded, "Failed to upload service image");
      await File.create({ ...uploaded.table, row_id: row.id }, { transaction: t });
    }

    await t.commit();
    return ClinicService.findByPk(row.id, { include: [{ model: File, as: "files" }] });
  });

  await cache.del(SERVICES_ALL_KEY);
  res.status(201).json({ status: "success", service: formatService(created) });
});

exports.updateService = catchAsync(async (req, res) => {
  const key = String(req.params.id || "").trim();
  const updated = await runInTransaction(async (t) => {
    const row = await ClinicService.findOne({
      where: /^\d+$/.test(key) ? { id: Number(key) } : { slug: key },
      include: [{ model: File, as: "files" }],
      transaction: t,
    });
    if (!row) throw new AppError("Service not found", 404);

    const body = req.body || {};
    const fields = {};
    if (typeof body.title === "string" && body.title.trim()) fields.title = body.title.trim().slice(0, 180);
    if (typeof body.description === "string") fields.description = body.description.trim();
    if (typeof body.iconName === "string") fields.iconName = body.iconName.trim().slice(0, 60);
    if (typeof body.badge === "string") fields.badge = body.badge.trim().slice(0, 100);
    if (typeof body.price === "string") fields.price = body.price.trim().slice(0, 60);
    if (typeof body.duration === "string") fields.duration = body.duration.trim().slice(0, 60);
    if (body.patientsCount !== undefined) fields.patientsCount = Number(body.patientsCount) || 0;
    if (typeof body.specialistName === "string") fields.specialistName = body.specialistName.trim().slice(0, 120);
    if (["ongoing", "completed", "upcoming"].includes(body.status)) fields.status = body.status;
    if (body.active !== undefined) fields.active = body.active === true || body.active === "true";
    if (body.sort !== undefined) fields.sort = Number(body.sort) || 0;

    if (req.files?.service_img) {
      const uploaded = await new Files(row, req.files.service_img, { transaction: t }).replace("service_img");
      throwIfUploadFailed(uploaded, "Failed to upload service image");
      await File.create({ ...uploaded.table, row_id: row.id }, { transaction: t });
    }

    await row.update(fields, { transaction: t });
    await t.commit();
    return ClinicService.findByPk(row.id, { include: [{ model: File, as: "files" }] });
  });

  await cache.del(SERVICES_ALL_KEY);
  res.status(200).json({ status: "success", service: formatService(updated) });
});

exports.deleteService = catchAsync(async (req, res) => {
  const key = String(req.params.id || "").trim();
  await runInTransaction(async (t) => {
    const row = await ClinicService.findOne({
      where: /^\d+$/.test(key) ? { id: Number(key) } : { slug: key },
      include: [{ model: File, as: "files" }],
      transaction: t,
    });
    if (!row) throw new AppError("Service not found", 404);
    for (const f of row.files || []) {
      await f.destroy({ transaction: t });
    }
    await row.destroy({ transaction: t });
    await t.commit();
  });
  await cache.del(SERVICES_ALL_KEY);
  res.status(200).json({ status: "success" });
});
