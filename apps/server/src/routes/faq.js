"use strict";
const { Router } = require("express");
const ctrls = require("../controllers");
const security = require("../security");
const { authenticate, requireRole } = require("../middleware/authenticate");

const router = Router();

router.get("/", ctrls.auth.isLoggedIn, ctrls.faq.listFaqs);
router.post(
  "/",
  security.csrfProtection,
  authenticate,
  requireRole("admin"),
  ctrls.faq.createFaq,
);
router.patch(
  "/:id",
  security.csrfProtection,
  authenticate,
  requireRole("admin"),
  ctrls.faq.updateFaq,
);
router.delete(
  "/:id",
  security.csrfProtection,
  authenticate,
  requireRole("admin"),
  ctrls.faq.deleteFaq,
);

module.exports = router;
