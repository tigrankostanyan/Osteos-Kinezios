"use strict";
const crypto = require("crypto");
const DB = require("../models");
const AppError = require("../utils/appError");
const catchAsync = require("../utils/catchAsync");

const { Inquiry } = DB.models;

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

function formatInquiry(row) {
  const plain = row.get ? row.get({ plain: true }) : row;
  return {
    id: plain.id,
    phone: plain.phone || "",
    question: plain.question,
    answered: Boolean(plain.answered),
    createdAt: plain.createdAt ? new Date(plain.createdAt).toISOString() : new Date().toISOString(),
  };
}

exports.createPublicInquiry = catchAsync(async (req, res) => {
  const body = req.body || {};
  const question = sanitizeText(body.question, 500);
  const phone = sanitizeText(body.phone, 24);
  const hasPhone = phone !== "" && phone !== "+374";

  if (question.length < 3) {
    throw new AppError("Հարցը չափազանց կարճ է", 400);
  }
  if (hasPhone && !isValidArmenianPhone(phone)) {
    throw new AppError("Խնդրում ենք մուտքագրել վավեր հեռախոսահամար", 400);
  }

  const created = await Inquiry.create({
    id: `inq-${crypto.randomUUID()}`,
    phone: hasPhone ? phone : "",
    question,
    answered: false,
  });

  res.status(201).json({ status: "success", ok: true, id: created.id });
});

exports.listAdminInquiries = catchAsync(async (req, res) => {
  const limit = Math.min(Math.max(Number(req.query.limit) || 25, 1), 100);
  const offset = Math.max(Number(req.query.offset) || 0, 0);
  const rows = await Inquiry.findAll({
    order: [["createdAt", "DESC"]],
    limit,
    offset,
  });
  res.status(200).json({
    status: "success",
    inquiries: rows.map(formatInquiry),
    limit,
    offset,
  });
});

exports.toggleAdminInquiry = catchAsync(async (req, res) => {
  const row = await Inquiry.findByPk(req.params.id);
  if (!row) throw new AppError("Հարցումը չի գտնվել", 404);
  await row.update({ answered: !row.answered });
  res.status(200).json({ status: "success", success: true, answered: Boolean(row.answered) });
});

exports.deleteAdminInquiry = catchAsync(async (req, res) => {
  const deleted = await Inquiry.destroy({ where: { id: req.params.id } });
  if (!deleted) throw new AppError("Հարցումը չի գտնվել", 404);
  res.status(200).json({ status: "success", success: true });
});
