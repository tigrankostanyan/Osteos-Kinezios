"use strict";
const crypto = require("crypto");
const DB = require("../models");
const AppError = require("../utils/appError");
const catchAsync = require("../utils/catchAsync");
const { notifyNewBooking } = require("../utils/notify");

const { Booking, ClinicService } = DB.models;

const DEFAULT_SERVICE_TITLES = {
  kinesitherapy: "Կինեզիոթերապիա և վերականգնում",
  spine: "Ողնաշարի և հոդերի բուժում",
  massage: "Բուժական և վերականգնողական մերսում",
  posture: "Կեցվածքի շտկում և սկոլիոզ",
  initial: "Առաջնային ախտորոշիչ խորհրդատվություն",
};

const ALLOWED_STATUSES = new Set(["pending", "confirmed", "completed", "cancelled"]);

function sanitizeText(val, maxLen) {
  if (typeof val !== "string") return "";
  return val
    .replace(/[\p{Cc}<>]/gu, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

function isValidArmenianPhone(raw) {
  if (typeof raw !== "string") return false;
  const digits = raw.replace(/\D/g, "");
  return (digits.length === 11 && digits.startsWith("374")) || (digits.length === 9 && digits.startsWith("0"));
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

function formatBooking(row, includeNotes = true) {
  const plain = row.get ? row.get({ plain: true }) : row;
  return {
    id: plain.id,
    patientCode: plain.patientCode,
    serviceCode: plain.serviceCode,
    name: plain.name,
    phone: plain.phone,
    email: plain.email || undefined,
    serviceId: plain.serviceId,
    serviceTitle: plain.serviceTitle,
    visitType: plain.visitType === "online" ? "online" : "clinic",
    date: plain.date,
    time: plain.time,
    notes: includeNotes && plain.notes ? plain.notes : undefined,
    progress: plain.progress,
    status: plain.status,
    createdAt: plain.createdAt ? new Date(plain.createdAt).toISOString() : new Date().toISOString(),
  };
}

async function resolveServiceTitle(serviceId) {
  if (DEFAULT_SERVICE_TITLES[serviceId]) return DEFAULT_SERVICE_TITLES[serviceId];
  const where = /^\d+$/.test(serviceId) ? { id: Number(serviceId) } : { slug: serviceId };
  const found = await ClinicService.findOne({ where }).catch(() => null);
  return found ? found.title : serviceId;
}

async function buildBookingPayload(body, { requireConsent }) {
  const name = sanitizeText(body.name, 80);
  const phone = sanitizeText(body.phone, 24);
  const email = body.email ? sanitizeText(body.email, 120) : null;
  const notes = body.notes ? sanitizeText(body.notes, 300) : null;
  const serviceId = sanitizeText(body.service || body.serviceId || "initial", 80);
  const visitType = body.visitType === "online" ? "online" : "clinic";
  const date = sanitizeText(body.date, 40) || "Առաջիկա օր";
  const time = sanitizeText(body.time, 40) || "Համաձայնեցմամբ";

  if (name.length < 2) throw new AppError("Խնդրում ենք մուտքագրել Ձեր անունը", 400);
  if (!isValidArmenianPhone(phone)) throw new AppError("Խնդրում ենք մուտքագրել վավեր հեռախոսահամար", 400);
  if (email && !isValidEmail(email)) throw new AppError("Խնդրում ենք մուտքագրել վավեր էլ․ հասցե", 400);
  if (requireConsent && body.consent !== true) throw new AppError("Անհրաժեշտ է տվյալների մշակման համաձայնություն", 400);

  const codeNum = crypto.randomInt(10000, 99999);
  const serviceTitle = await resolveServiceTitle(serviceId);

  return {
    id: `bk-${crypto.randomUUID()}`,
    patientCode: `PID: 2026${String(codeNum).slice(0, 3)}`,
    serviceCode: `KIN-${codeNum}`,
    name,
    phone,
    email,
    serviceId,
    serviceTitle,
    visitType,
    date,
    time,
    notes,
    progress: "01/10",
    status:
      !requireConsent && typeof body.status === "string" && ALLOWED_STATUSES.has(body.status)
        ? body.status
        : "pending",
  };
}

exports.createPublicBooking = catchAsync(async (req, res) => {
  const body = req.body || {};
  if (typeof body.honeypot === "string" && body.honeypot.trim().length > 0) {
    return res.status(200).json({ status: "success", ok: true });
  }
  const payload = await buildBookingPayload(body, { requireConsent: true });
  const created = await Booking.create(payload);
  notifyNewBooking(formatBooking(created, true)).catch((err) => {
    console.error("[booking] Notification dispatch failed:", err?.message || err);
  });
  res.status(201).json({ status: "success", ok: true, id: created.id });
});

exports.listAdminBookings = catchAsync(async (req, res) => {
  const limit = Math.min(Math.max(Number(req.query.limit) || 25, 1), 100);
  const offset = Math.max(Number(req.query.offset) || 0, 0);
  const rows = await Booking.findAll({
    order: [["createdAt", "DESC"]],
    limit,
    offset,
  });
  res.status(200).json({
    status: "success",
    bookings: rows.map((r) => formatBooking(r, true)),
    limit,
    offset,
  });
});

exports.getAdminBookingById = catchAsync(async (req, res) => {
  const row = await Booking.findByPk(req.params.id);
  if (!row) throw new AppError("Գրանցումը չի գտնվել", 404);
  res.status(200).json({ status: "success", booking: formatBooking(row, true) });
});

exports.createAdminBooking = catchAsync(async (req, res) => {
  const payload = await buildBookingPayload(req.body || {}, { requireConsent: false });
  const created = await Booking.create(payload);
  res.status(201).json({ status: "success", booking: formatBooking(created, true) });
});

exports.updateAdminBookingStatus = catchAsync(async (req, res) => {
  const status = String(req.body?.status || "");
  if (!ALLOWED_STATUSES.has(status)) {
    throw new AppError("Անվավեր գրանցման կարգավիճակ", 400);
  }
  const [updated] = await Booking.update({ status }, { where: { id: req.params.id } });
  if (!updated) throw new AppError("Գրանցումը չի գտնվել", 404);
  res.status(200).json({ status: "success", success: true });
});

exports.deleteAdminBooking = catchAsync(async (req, res) => {
  const deleted = await Booking.destroy({ where: { id: req.params.id } });
  if (!deleted) throw new AppError("Գրանցումը չի գտնվել", 404);
  res.status(200).json({ status: "success", success: true });
});
