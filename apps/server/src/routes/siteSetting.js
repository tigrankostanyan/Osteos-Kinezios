"use strict";
const { Router } = require("express");
const ctrls = require("../controllers");
const security = require("../security");
const { authenticate, requireRole } = require("../middleware/authenticate");
const { adminUploadMiddleware } = require("../utils/upload");

const router = Router();

router.get("/", ctrls.siteSetting.getPublicSiteSettings);
router.get(
  "/admin",
  authenticate,
  requireRole("admin"),
  ctrls.siteSetting.getAdminSiteSettings,
);
router.get(
  "/notifications",
  authenticate,
  requireRole("admin"),
  ctrls.siteSetting.getNotificationSettings,
);
router.put(
  "/notifications",
  authenticate,
  requireRole("admin"),
  security.csrfProtection,
  ctrls.siteSetting.updateNotificationSettings,
);
router.post(
  "/notifications/test",
  authenticate,
  requireRole("admin"),
  security.csrfProtection,
  ctrls.siteSetting.testNotificationSettings,
);
router.post(
  "/notifications/telegram/detect-chat",
  authenticate,
  requireRole("admin"),
  security.csrfProtection,
  ctrls.siteSetting.detectTelegramChatId,
);
router.post(
  "/",
  authenticate,
  requireRole("admin"),
  ...adminUploadMiddleware,
  security.csrfProtection,
  ctrls.siteSetting.updateSiteSettings,
);
router.put(
  "/",
  authenticate,
  requireRole("admin"),
  ...adminUploadMiddleware,
  security.csrfProtection,
  ctrls.siteSetting.updateSiteSettings,
);
router.delete(
  "/media/:slot",
  security.csrfProtection,
  authenticate,
  requireRole("admin"),
  ctrls.siteSetting.deleteSiteMedia,
);

module.exports = router;
