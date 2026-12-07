"use strict";
const { Router } = require("express");
const ctrls = require("../controllers");
const security = require("../security");
const { authenticate, requireRole } = require("../middleware/authenticate");
const { adminUploadMiddleware } = require("../utils/upload");
const { verifyTurnstile } = require("../middleware/turnstile");
const { contactLimiter } = require("../utils/limiter");

const router = Router();

router.get("/", ctrls.auth.isLoggedIn, ctrls.testimonial.listTestimonials);
router.post(
  "/submit",
  contactLimiter,
  security.csrfProtection,
  verifyTurnstile,
  ctrls.testimonial.submitPublicTestimonial,
);
router.post(
  "/",
  authenticate,
  requireRole("admin"),
  ...adminUploadMiddleware,
  security.csrfProtection,
  ctrls.testimonial.createTestimonial,
);
router.patch(
  "/:id",
  authenticate,
  requireRole("admin"),
  ...adminUploadMiddleware,
  security.csrfProtection,
  ctrls.testimonial.updateTestimonial,
);
router.delete(
  "/:id",
  security.csrfProtection,
  authenticate,
  requireRole("admin"),
  ctrls.testimonial.deleteTestimonial,
);

module.exports = router;
