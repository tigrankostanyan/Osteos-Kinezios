const crypto = require("crypto");
const rateLimit = require("express-rate-limit");
const { logSecurityEvent, EVENT } = require("./securityLogger");
const { recordAbuse } = require("../middleware/ipBlacklist");

// Per-route abuse limits using fast in-memory store.
const isProduction = process.env.NODE_ENV === "production";
const isDev = !isProduction;

// Worst-case back-off hint; the library reports the window.
function retryAfterSeconds(options) {
  return Math.max(1, Math.ceil(options.windowMs / 1000));
}

const LOOPBACK_IPS = new Set(["127.0.0.1", "::1", "::ffff:127.0.0.1"]);

function isInternalSsrRequest(req) {
  const ip = String(req.ip || req.socket?.remoteAddress || "").trim();
  if (!LOOPBACK_IPS.has(ip)) return false;
  const configuredSecret = String(process.env.INTERNAL_SSR_SECRET || "").trim();
  if (configuredSecret) {
    const headerSecret = String(req.headers["x-internal-ssr-secret"] || "").trim();
    if (!headerSecret || headerSecret.length !== configuredSecret.length) return false;
    return crypto.timingSafeEqual(Buffer.from(headerSecret), Buffer.from(configuredSecret));
  }
  return String(req.headers["user-agent"] || "") === "PlusMinus-Web-SSR/1.0";
}

/* Builds a limiter with the shared 429 contract. */
function buildLimiter({
  windowMs,
  max,
  message,
  error = "rate_limit_exceeded",
  event = EVENT.RATE_LIMIT_HIT,
  details = {},
  passOnStoreError = !isProduction,
  skip,
  escalateAbuse = true,
}) {
  return rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    passOnStoreError,
    ...(typeof skip === "function" ? { skip } : {}),
    handler: (req, res, next, options) => {
      logSecurityEvent(
        event,
        {
          ip: req.ip,
          userAgent: req.headers["user-agent"],
          details: {
            route: req.originalUrl,
            limit: options.max,
            windowMs: options.windowMs,
            ...details,
          },
          req,
        },
        "warn",
      );
      if (escalateAbuse) {
        // Repeated limit hits on sensitive endpoints escalate to an IP block.
        recordAbuse(req.ip, `rate_limit:${req.originalUrl}`).catch(() => {});
      }
      res.status(429).json({
        status: "fail",
        error,
        message,
        retryAfter: retryAfterSeconds(options),
      });
    },
  });
}

const loginLimiter = buildLimiter({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message:
    "Too many login attempts from this IP, please try again in an hour",
});
// Reset-link probing: the token is 256-bit, but a tight cap keeps scanners out.
const resetTokenLimiter = buildLimiter({
  windowMs: 15 * 60 * 1000,
  max: 15,
  error: "reset_token_rate_limit",
  message: "Too many attempts. Please try again later.",
  details: { type: "reset_token" },
});
// Admin data reads: caps bulk extraction through a stolen or abused session.
const adminReadLimiter = buildLimiter({
  windowMs: 60 * 1000,
  max: 90,
  error: "admin_read_rate_limit",
  message: "Too many requests. Please slow down.",
  details: { type: "admin_read" },
});
const refreshLimiter = buildLimiter({
  windowMs: 60 * 1000,
  max: 30,
  message: "Too many token refresh requests, please try again later",
});
// MFA challenge step: separate budget so TOTP typos cannot exhaust login limits.
const mfaChallengeLimiter = buildLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  error: "mfa_rate_limit",
  message: "Too many verification attempts. Please try again later.",
  details: { type: "mfa" },
});
const contactLimiter = buildLimiter({
  windowMs: 60 * 60 * 1000,
  max: 10,
  message:
    "Too many contact submissions from this IP, please try again in an hour",
});
const orderLimiter = buildLimiter({
  windowMs: 60 * 60 * 1000,
  max: 30,
  passOnStoreError: true,
  message: "Too many order requests from this IP, please try again in an hour",
});
const bookingLimiter = buildLimiter({
  windowMs: 60 * 60 * 1000,
  max: 15,
  passOnStoreError: true,
  message:
    "Չափազանց շատ գրանցման հարցումներ։ Խնդրում ենք փորձել մեկ ժամից։",
  details: { type: "booking" },
});
const chatSendLimiter = buildLimiter({
  windowMs: 60 * 1000,
  max: 25,
  passOnStoreError: true,
  message:
    "Չափազանց շատ հաղորդագրություններ։ Խնդրում ենք սպասել մեկ րոպե։",
  details: { type: "chat_send" },
});
const csrfTokenLimiter = buildLimiter({
  windowMs: 60 * 1000,
  max: isDev ? 200 : 120,
  passOnStoreError: true,
  escalateAbuse: false,
  message: "Too many CSRF token requests. Please wait a moment.",
});
const emailChangeRequestLimiter = buildLimiter({
  windowMs: 15 * 60 * 1000,
  max: 5,
  error: "email_change_rate_limit",
  message: "Չափազանց շատ հարցումներ։ Խնդրում ենք փորձել 15 րոպեից։",
  details: { type: "email_change_request" },
});
const emailChangeVerifyLimiter = buildLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  error: "email_change_verify_rate_limit",
  message: "Չափազանց շատ փորձեր։ Խնդրում ենք փորձել 15 րոպեից։",
  details: { type: "email_change_verify" },
});
const apiLimiter = buildLimiter({
  windowMs: 60 * 60 * 1000,
  max: 5000,
  skip: isInternalSsrRequest,
  passOnStoreError: true,
  escalateAbuse: false,
  message:
    "Այս IP-ից չափազանց շատ հարցումներ են ուղարկվել, խնդրում ենք կրկին փորձել մեկ ժամից։",
});
module.exports = {
  buildLimiter,
  isInternalSsrRequest,
  loginLimiter,
  resetTokenLimiter,
  adminReadLimiter,
  mfaChallengeLimiter,
  refreshLimiter,
  contactLimiter,
  orderLimiter,
  bookingLimiter,
  chatSendLimiter,
  csrfTokenLimiter,
  emailChangeRequestLimiter,
  emailChangeVerifyLimiter,
  apiLimiter,
};
