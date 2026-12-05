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
const { CONSULTATIONS_ALL_KEY, CONSULTATIONS_TTL } = require("../constants/cache");
const { canUseAdminPrivilege } = require("./auth");
const { isDbUnavailableError } = require("../utils/dbUnavailable");

const { Consultation, File } = DB.models;

function extractYouTubeId(raw) {
  if (!raw) return "";
  const str = String(raw).trim();
  const match = str.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  return match ? match[1] : str.slice(0, 64);
}

function formatConsultation(row) {
  const plain = row.get ? row.get({ plain: true }) : row;
  const files = serializeFiles(plain.files || []);
  return {
    id: plain.slug || String(plain.id),
    dbId: plain.id,
    slug: plain.slug,
    title: plain.title,
    patientName: plain.patientName,
    diagnosis: plain.diagnosis,
    duration: plain.duration,
    youtubeUrl: plain.youtubeUrl,
    youtubeId: plain.youtubeId,
    heightClass: plain.heightClass || "h-[360px] sm:h-[420px]",
    active: Boolean(plain.active),
    sort: Number(plain.sort || 0),
    thumbnail: findFileUrl(plain.files || [], "consultation_img") || "",
    files,
  };
}

exports.listConsultations = catchAsync(async (req, res) => {
  const includeInactive = req.query.includeInactive === "true" && canUseAdminPrivilege(req);
  if (!includeInactive) {
    const cached = await cache.get(CONSULTATIONS_ALL_KEY);
    if (cached) {
      return res.status(200).json({ status: "success", fromCache: true, consultations: cached });
    }
  }
  const where = includeInactive ? {} : { active: true };
  try {
    const rows = await Consultation.findAll({
      where,
      include: [{ model: File, as: "files" }],
      order: [["sort", "ASC"], ["id", "ASC"]],
    });
    const consultations = rows.map(formatConsultation);
    if (!includeInactive) {
      await cache.set(CONSULTATIONS_ALL_KEY, consultations, CONSULTATIONS_TTL);
    }
    return res.status(200).json({ status: "success", fromCache: false, consultations });
  } catch (err) {
    if (!includeInactive && isDbUnavailableError(err)) {
      return res.status(200).json({ status: "success", degraded: true, fromCache: false, consultations: [] });
    }
    throw err;
  }
});

exports.createConsultation = catchAsync(async (req, res) => {
  const body = req.body || {};
  const title = String(body.title || "").trim();
  const youtubeUrl = String(body.youtubeUrl || "").trim();
  if (!title || !youtubeUrl) {
    throw new AppError("Title and YouTube URL are required", 400);
  }
  const slug = String(body.slug || body.id || `consult-${crypto.randomBytes(4).toString("hex")}`)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "")
    .slice(0, 80);

  const created = await runInTransaction(async (t) => {
    const row = await Consultation.create(
      {
        slug: slug || `consult-${Date.now()}`,
        title: title.slice(0, 220),
        patientName: String(body.patientName || "").trim().slice(0, 120),
        diagnosis: String(body.diagnosis || "").trim().slice(0, 140),
        duration: String(body.duration || "04:00").trim().slice(0, 40),
        youtubeUrl: youtubeUrl.slice(0, 512),
        youtubeId: extractYouTubeId(body.youtubeId || youtubeUrl),
        heightClass: String(body.heightClass || "h-[360px] sm:h-[420px]").slice(0, 80),
        active: body.active !== false && body.active !== "false",
        sort: Number(body.sort) || 0,
      },
      { transaction: t },
    );

    if (req.files?.consultation_img) {
      row.files = [];
      const uploaded = await new Files(row, req.files.consultation_img, { transaction: t }).add("consultation_img");
      throwIfUploadFailed(uploaded, "Failed to upload consultation thumbnail");
      await File.create({ ...uploaded.table, row_id: row.id }, { transaction: t });
    }

    await t.commit();
    return Consultation.findByPk(row.id, { include: [{ model: File, as: "files" }] });
  });

  await cache.del(CONSULTATIONS_ALL_KEY);
  res.status(201).json({ status: "success", consultation: formatConsultation(created) });
});

exports.updateConsultation = catchAsync(async (req, res) => {
  const key = String(req.params.id || "").trim();
  const updated = await runInTransaction(async (t) => {
    const row = await Consultation.findOne({
      where: /^\d+$/.test(key) ? { id: Number(key) } : { slug: key },
      include: [{ model: File, as: "files" }],
      transaction: t,
    });
    if (!row) throw new AppError("Consultation not found", 404);

    const body = req.body || {};
    const fields = {};
    if (typeof body.title === "string" && body.title.trim()) fields.title = body.title.trim().slice(0, 220);
    if (typeof body.patientName === "string") fields.patientName = body.patientName.trim().slice(0, 120);
    if (typeof body.diagnosis === "string") fields.diagnosis = body.diagnosis.trim().slice(0, 140);
    if (typeof body.duration === "string") fields.duration = body.duration.trim().slice(0, 40);
    if (typeof body.youtubeUrl === "string" && body.youtubeUrl.trim()) {
      fields.youtubeUrl = body.youtubeUrl.trim().slice(0, 512);
      fields.youtubeId = extractYouTubeId(body.youtubeId || body.youtubeUrl);
    }
    if (typeof body.heightClass === "string") fields.heightClass = body.heightClass.trim().slice(0, 80);
    if (body.active !== undefined) fields.active = body.active === true || body.active === "true";
    if (body.sort !== undefined) fields.sort = Number(body.sort) || 0;

    if (req.files?.consultation_img) {
      const uploaded = await new Files(row, req.files.consultation_img, { transaction: t }).replace("consultation_img");
      throwIfUploadFailed(uploaded, "Failed to upload consultation thumbnail");
      await File.create({ ...uploaded.table, row_id: row.id }, { transaction: t });
    }

    await row.update(fields, { transaction: t });
    await t.commit();
    return Consultation.findByPk(row.id, { include: [{ model: File, as: "files" }] });
  });

  await cache.del(CONSULTATIONS_ALL_KEY);
  res.status(200).json({ status: "success", consultation: formatConsultation(updated) });
});

exports.deleteConsultation = catchAsync(async (req, res) => {
  const key = String(req.params.id || "").trim();
  await runInTransaction(async (t) => {
    const row = await Consultation.findOne({
      where: /^\d+$/.test(key) ? { id: Number(key) } : { slug: key },
      include: [{ model: File, as: "files" }],
      transaction: t,
    });
    if (!row) throw new AppError("Consultation not found", 404);
    for (const f of row.files || []) {
      await f.destroy({ transaction: t });
    }
    await row.destroy({ transaction: t });
    await t.commit();
  });
  await cache.del(CONSULTATIONS_ALL_KEY);
  res.status(200).json({ status: "success" });
});
