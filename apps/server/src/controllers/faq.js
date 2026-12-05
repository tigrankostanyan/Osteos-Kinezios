"use strict";
const crypto = require("crypto");
const DB = require("../models");
const cache = require("../utils/cache");
const AppError = require("../utils/appError");
const catchAsync = require("../utils/catchAsync");
const { FAQS_ALL_KEY, FAQS_TTL } = require("../constants/cache");
const { canUseAdminPrivilege } = require("./auth");
const { isDbUnavailableError } = require("../utils/dbUnavailable");

const { Faq } = DB.models;

function formatFaq(row) {
  const plain = row.get ? row.get({ plain: true }) : row;
  return {
    id: plain.slug || String(plain.id),
    dbId: plain.id,
    slug: plain.slug,
    question: plain.question,
    answer: plain.answer,
    category: plain.category || "Ընդհանուր",
    active: Boolean(plain.active),
    sort: Number(plain.sort || 0),
  };
}

exports.listFaqs = catchAsync(async (req, res) => {
  const includeInactive = req.query.includeInactive === "true" && canUseAdminPrivilege(req);
  if (!includeInactive) {
    const cached = await cache.get(FAQS_ALL_KEY);
    if (cached) {
      return res.status(200).json({ status: "success", fromCache: true, faqs: cached });
    }
  }
  const where = includeInactive ? {} : { active: true };
  try {
    const rows = await Faq.findAll({
      where,
      order: [["sort", "ASC"], ["id", "ASC"]],
    });
    const faqs = rows.map(formatFaq);
    if (!includeInactive) {
      await cache.set(FAQS_ALL_KEY, faqs, FAQS_TTL);
    }
    return res.status(200).json({ status: "success", fromCache: false, faqs });
  } catch (err) {
    if (!includeInactive && isDbUnavailableError(err)) {
      return res.status(200).json({ status: "success", degraded: true, fromCache: false, faqs: [] });
    }
    throw err;
  }
});

exports.createFaq = catchAsync(async (req, res) => {
  const body = req.body || {};
  const question = String(body.question || "").trim();
  const answer = String(body.answer || "").trim();
  if (!question || !answer) {
    throw new AppError("Question and answer are required", 400);
  }
  const slug = String(body.slug || body.id || `q-${crypto.randomBytes(4).toString("hex")}`)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "")
    .slice(0, 80);

  const row = await Faq.create({
    slug: slug || `q-${Date.now()}`,
    question,
    answer,
    category: String(body.category || "Ընդհանուր").trim().slice(0, 100),
    active: body.active !== false && body.active !== "false",
    sort: Number(body.sort) || 0,
  });

  await cache.del(FAQS_ALL_KEY);
  res.status(201).json({ status: "success", faq: formatFaq(row) });
});

exports.updateFaq = catchAsync(async (req, res) => {
  const key = String(req.params.id || "").trim();
  const row = await Faq.findOne({
    where: /^\d+$/.test(key) ? { id: Number(key) } : { slug: key },
  });
  if (!row) throw new AppError("FAQ not found", 404);

  const body = req.body || {};
  const fields = {};
  if (typeof body.question === "string" && body.question.trim()) fields.question = body.question.trim();
  if (typeof body.answer === "string" && body.answer.trim()) fields.answer = body.answer.trim();
  if (typeof body.category === "string") fields.category = body.category.trim().slice(0, 100);
  if (body.active !== undefined) fields.active = body.active === true || body.active === "true";
  if (body.sort !== undefined) fields.sort = Number(body.sort) || 0;

  await row.update(fields);
  await cache.del(FAQS_ALL_KEY);
  res.status(200).json({ status: "success", faq: formatFaq(row) });
});

exports.deleteFaq = catchAsync(async (req, res) => {
  const key = String(req.params.id || "").trim();
  const row = await Faq.findOne({
    where: /^\d+$/.test(key) ? { id: Number(key) } : { slug: key },
  });
  if (!row) throw new AppError("FAQ not found", 404);
  await row.destroy();
  await cache.del(FAQS_ALL_KEY);
  res.status(200).json({ status: "success" });
});
