"use strict";
const { Router } = require("express");
const ctrls = require("../controllers");
const security = require("../security");
const { authenticate, requireRole } = require("../middleware/authenticate");
const { adminUploadMiddleware } = require("../utils/upload");

const router = Router();

router.get("/", ctrls.auth.isLoggedIn, ctrls.consultation.listConsultations);
router.post(
  "/",
  authenticate,
  requireRole("admin"),
  ...adminUploadMiddleware,
  security.csrfProtection,
  ctrls.consultation.createConsultation,
);
router.patch(
  "/:id",
  authenticate,
  requireRole("admin"),
  ...adminUploadMiddleware,
  security.csrfProtection,
  ctrls.consultation.updateConsultation,
);
router.delete(
  "/:id",
  security.csrfProtection,
  authenticate,
  requireRole("admin"),
  ctrls.consultation.deleteConsultation,
);

module.exports = router;
