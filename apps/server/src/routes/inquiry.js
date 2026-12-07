"use strict";
const { Router } = require("express");
const ctrls = require("../controllers");
const security = require("../security");
const { authenticate, requireRole } = require("../middleware/authenticate");
const { verifyTurnstile } = require("../middleware/turnstile");
const { contactLimiter, adminReadLimiter } = require("../utils/limiter");

const router = Router();

router.post("/", contactLimiter, security.csrfProtection, verifyTurnstile, ctrls.inquiry.createPublicInquiry);
router.get("/", authenticate, requireRole("admin"), adminReadLimiter, ctrls.inquiry.listAdminInquiries);
router.patch(
  "/:id",
  security.csrfProtection,
  authenticate,
  requireRole("admin"),
  ctrls.inquiry.toggleAdminInquiry,
);
router.delete(
  "/:id",
  security.csrfProtection,
  authenticate,
  requireRole("admin"),
  ctrls.inquiry.deleteAdminInquiry,
);

module.exports = router;
