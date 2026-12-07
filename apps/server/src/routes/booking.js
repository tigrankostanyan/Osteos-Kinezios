"use strict";
const { Router } = require("express");
const ctrls = require("../controllers");
const security = require("../security");
const { authenticate, requireRole } = require("../middleware/authenticate");
const { verifyTurnstile } = require("../middleware/turnstile");
const { bookingLimiter, adminReadLimiter } = require("../utils/limiter");

const router = Router();

router.post("/", bookingLimiter, security.csrfProtection, verifyTurnstile, ctrls.booking.createPublicBooking);
router.get("/", authenticate, requireRole("admin"), adminReadLimiter, ctrls.booking.listAdminBookings);
router.post(
  "/admin",
  security.csrfProtection,
  authenticate,
  requireRole("admin"),
  ctrls.booking.createAdminBooking,
);
router.get("/:id", authenticate, requireRole("admin"), adminReadLimiter, ctrls.booking.getAdminBookingById);
router.patch(
  "/:id",
  security.csrfProtection,
  authenticate,
  requireRole("admin"),
  ctrls.booking.updateAdminBookingStatus,
);
router.delete(
  "/:id",
  security.csrfProtection,
  authenticate,
  requireRole("admin"),
  ctrls.booking.deleteAdminBooking,
);

module.exports = router;
