"use strict";
// Cloudflare Turnstile verification for public forms. Disabled (pass-through)
// until TURNSTILE_SECRET_KEY is set; once set it fails closed.
const AppError = require("../utils/appError");
const { recordAbuse } = require("./ipBlacklist");
const { logSecurityEvent, EVENT } = require("../utils/securityLogger");

const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

async function verifyTurnstile(req, res, next) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  const token = req.body?.turnstileToken;
  if (req.body && "turnstileToken" in req.body) delete req.body.turnstileToken;
  if (!secret) return next();

  // Honeypot submissions are answered by the controller without a token.
  if (typeof req.body?.honeypot === "string" && req.body.honeypot.trim()) {
    return next();
  }

  const fail = (reason) => {
    recordAbuse(req.ip, `turnstile_${reason}`, 2).catch(() => {});
    logSecurityEvent(
      EVENT.BOT_DETECTED,
      { ip: req.ip, userAgent: req.headers["user-agent"], details: { reason: `turnstile_${reason}` }, req },
      "warn",
    );
    return next(
      new AppError("Անվտանգության ստուգումը չանցավ։ Թարմացրեք էջը և փորձեք կրկին։", 400, "CAPTCHA_FAILED"),
    );
  };

  if (typeof token !== "string" || token.length < 10 || token.length > 2048) {
    return fail("missing");
  }

  let data;
  try {
    const body = new URLSearchParams({ secret, response: token });
    if (req.ip) body.set("remoteip", req.ip);
    const resp = await fetch(VERIFY_URL, {
      method: "POST",
      body,
      signal: AbortSignal.timeout(5000),
    });
    data = await resp.json();
  } catch (err) {
    console.error("[turnstile] verification unavailable:", err?.message || err);
    return next(new AppError("Անվտանգության ստուգումը ժամանակավորապես անհասանելի է։", 503, "CAPTCHA_UNAVAILABLE"));
  }
  if (!data?.success) return fail("rejected");
  return next();
}

module.exports = { verifyTurnstile };
