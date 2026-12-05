"use strict";
const { Router } = require("express");
const ctrls = require("../controllers");
const security = require("../security");
const { authenticate, requireRole } = require("../middleware/authenticate");
const { adminUploadMiddleware } = require("../utils/upload");

const router = Router();

router.get("/", ctrls.auth.isLoggedIn, ctrls.clinicService.listServices);
router.post(
  "/",
  authenticate,
  requireRole("admin"),
  ...adminUploadMiddleware,
  security.csrfProtection,
  ctrls.clinicService.createService,
);
router.patch(
  "/:id",
  authenticate,
  requireRole("admin"),
  ...adminUploadMiddleware,
  security.csrfProtection,
  ctrls.clinicService.updateService,
);
router.delete(
  "/:id",
  security.csrfProtection,
  authenticate,
  requireRole("admin"),
  ctrls.clinicService.deleteService,
);

module.exports = router;
