const crypto = require("crypto");
const catchAsync = require("../utils/catchAsync");
const AppError = require("./../utils/appError");
const Email = require("../utils/Email");
const Validator = require("../utils/validation");
const { safePasswordCompare } = require("../utils/timingSafe");
const {
  hashPassword,
  needsRehash,
  passwordPolicyProblems,
} = require("../utils/password");
const sessionManager = require("../utils/sessionManager");
const { publicUrl } = require("../utils/publicUrl");
const {
  createSessionAndSetCookies,
  clearSessionCookies,
  invalidateSession,
  revokeAllUserSessions,
  getSessionFromCookies,
  verifySessionBinding,
} = require("../lib/session");
const { logSecurityEvent, EVENT } = require("../utils/securityLogger");
const { isAdminMfaMandatory } = require("../middleware/authenticate");
const { parseAllowlist, normalizeIp } = require("../middleware/adminIpAllowlist");
const { recordAbuse } = require("../middleware/ipBlacklist");
const redis = require("../utils/redisClient");
const DB = require("../models");
const { User } = DB.models;
const { Op } = DB.Sequelize;
// Safe user DTO: never expose internal security fields.
function safeUserDTO(user) {
  const dto = user.toJSON ? user.toJSON() : { ...user.get() };
  // Never leak these even if toJSON fails
  delete dto.password;
  delete dto.passwordResetToken;
  delete dto.passwordResetExpires;
  delete dto.sessionVersion;
  delete dto.disabledAt;
  delete dto.deleted;
  return dto;
}
// Fire-and-forget security alert; a mail failure must never break auth flows.
function notifyAdmin(user, req, title, message) {
  if (!user?.email || !Email.isConfigured()) return;
  try {
    new Email(user, "")
      .sendSecurityNotice(title, message, {
        ip: req.ip,
        userAgent: req.headers["user-agent"],
      })
      .catch((err) =>
        console.error("[AUTH] security notice failed:", err?.message || err),
      );
  } catch (err) {
    console.error("[AUTH] security notice failed:", err?.message || err);
  }
}
function sendAuthResponse(
  res,
  req,
  { user, statusCode = 200, redirect = false },
) {
  if (redirect) {
    return res.redirect("/");
  }
  res.status(statusCode).json({
    status: "success",
    time: `${Date.now() - req.time} ms`,
    user: safeUserDTO(user),
    reload: true,
  });
}
exports.signIn = catchAsync(async (req, res, next) => {
  const email =
    typeof req.body?.email === "string"
      ? req.body.email.trim().toLowerCase()
      : "";
  const password =
    typeof req.body?.password === "string" ? req.body.password : "";
  req.body.email = email;
  req.body.password = password;
  const validator = new Validator(req.body);
  validator.required("email").required("password").validate();
  const user = await User.findOne({
    where: { email },
    include: [
      { model: DB.models.File, as: "files" },
    ],
  });
  // Generic error: same message for a missing user or a wrong password.
  const authErr = new AppError("Սխալ էլ․ հասցե կամ գաղտնաբառ", 401);
  const userPassword = user ? user.password : null;
  const passwordValid = await safePasswordCompare(password, userPassword);
  if (!user || !passwordValid || user.role !== "admin") {
    // Feed the per-(identifier, IP) lockout counter when the guard is mounted.
    req.recordLoginFailure?.();
    // Each failed login is an abuse strike: ~9 failures in 10 minutes block the IP.
    recordAbuse(req.ip, "login_failure", 3).catch(() => {});
    logSecurityEvent(
      EVENT.LOGIN_FAILURE,
      {
        userId: user?.id,
        ip: req.ip,
        userAgent: req.headers["user-agent"],
        details: {
          email,
          reason: !user
            ? "user_not_found"
            : !passwordValid
              ? "wrong_password"
              : "non_admin_role",
        },
        req,
      },
      "warn",
    );
    return next(authErr);
  }
  if (user.disabledAt) {
    logSecurityEvent(
      EVENT.LOGIN_FAILURE,
      {
        userId: user.id,
        ip: req.ip,
        details: { reason: "user_disabled" },
        req,
      },
      "warn",
    );
    return next(authErr);
  }
  // AUTH-02: migrate legacy bcrypt hashes to Argon2id in the background.
  if (needsRehash(user.password)) {
    hashPassword(password)
      .then((hash) =>
        User.update({ password: hash }, { where: { id: user.id } }),
      )
      .catch((err) =>
        console.error("[AUTH] background password rehash failed:", err.message),
      );
  }
  // MFA-enabled admins get a challenge token, not a session (AUTH-04).
  if (user.role === "admin" && user.mfaEnabledAt) {
    const mfaToken = sessionManager.createMfaChallengeToken(user);
    logSecurityEvent(EVENT.MFA_CHALLENGE_ISSUED, {
      userId: user.id,
      ip: req.ip,
      userAgent: req.headers["user-agent"],
      details: { reason: "password_accepted" },
      req,
    });
    // Password was correct, so reset the brute-force counter; MFA has its own.
    req.recordLoginSuccess?.();
    return res.status(200).json({ status: "mfa_required", mfaToken });
  }
  await createSessionAndSetCookies(user, req, res);
  logSecurityEvent(EVENT.LOGIN_SUCCESS, {
    userId: user.id,
    ip: req.ip,
    userAgent: req.headers["user-agent"],
    details: { method: "password" },
    req,
  });
  // Record success too: the row is part of the brute-force audit trail.
  req.recordLoginSuccess?.();
  notifyAdmin(user, req, "Նոր մուտք ադմին պանել", "Ձեր ադմինի հաշվով կատարվել է նոր մուտք։");
  sendAuthResponse(res, req, {
    user,
  });
});
// Sessions are server-side double-cookie sessions now; there is no refresh
// token. This endpoint only reports whether the session is still alive.
exports.refreshToken = catchAsync(async (req, res, next) => {
  const session = await getSessionFromCookies(req);
  const binding = verifySessionBinding(req, session);
  if (!binding.ok) {
    if (
      session?._tokenHash &&
      (binding.reason === "user_agent_mismatch" ||
        binding.reason === "sig_mismatch" ||
        binding.reason === "fingerprint_mismatch")
    ) {
      await invalidateSession(session._tokenHash, "suspicious").catch((err) => {
        console.error("[refreshToken] failed to destroy hijacked session:", err);
      });
      logSecurityEvent(
        binding.reason === "sig_mismatch"
          ? EVENT.SIG_MISMATCH
          : EVENT.FINGERPRINT_MISMATCH,
        {
          ip: req.ip,
          userId: session.user_id,
          userAgent: req.headers["user-agent"],
          details: { reason: binding.reason, source: "refreshToken" },
          req,
        },
        "warn",
      );
    }
    clearSessionCookies(res, req);
    return next(new AppError("Session expired", 401));
  }
  const user = await User.findByPk(session.user_id, {
    include: [
      { model: DB.models.File, as: "files" },
    ],
  });
  if (!user || user.disabledAt || user.deleted) {
    clearSessionCookies(res, req);
    return next(new AppError("User not found or disabled", 401));
  }
  res.status(200).json({ status: "success", user: safeUserDTO(user) });
});
exports.logOut = catchAsync(async (req, res, next) => {
  // SPA double-cookie session
  const sessionToken = req.cookies?.session_token;
  if (sessionToken) {
    await invalidateSession(
      crypto.createHash("sha256").update(sessionToken).digest("hex"),
      "manual_logout",
    );
  }
  if (req.user?.id) {
    require("../lib/sse").closeAdminOrderClientsForUser(req.user.id);
  }
  clearSessionCookies(res, req);
  logSecurityEvent(EVENT.LOGOUT, {
    userId: req.user?.id,
    ip: req.ip,
    userAgent: req.headers["user-agent"],
    req,
  });
  if (req.headers.accept && req.headers.accept.includes("text/html")) {
    return res.redirect("/");
  }
  res.status(200).json({
    status: "success",
    message: "Դուք դուրս եք եկել հաշվից",
    redirect: "/",
  });
});
exports.logoutAll = catchAsync(async (req, res, next) => {
  if (!req.user) {
    return next(new AppError("Not authenticated", 401));
  }
  await revokeAllUserSessions(req.user.id, "manual_logout").catch(() => {});
  clearSessionCookies(res, req);
  logSecurityEvent(EVENT.LOGOUT_ALL, {
    userId: req.user.id,
    ip: req.ip,
    userAgent: req.headers["user-agent"],
    req,
  });
  res.status(200).json({
    status: "success",
    message: "Բոլոր սեսիաները դադարեցվել են",
  });
});
// Returns current authenticated user; verifies token is still valid
exports.safeUserDTO = safeUserDTO;
exports.getMe = catchAsync(async (req, res, next) => {
  // Re-verify server-authoritative state
  const user = await User.findByPk(req.user.id, {
    include: [
      { model: DB.models.File, as: "files" },
    ],
  });
  if (!user || user.disabledAt || user.deleted) {
    clearSessionCookies(res, req);
    return res
      .status(401)
      .json({ status: "fail", message: "User not found or disabled" });
  }
  res.status(200).json({
    status: "success",
    user: safeUserDTO(user),
  });
});
// Verifies the session, then loads req.user from DB
exports.protect = catchAsync(async (req, res, next) => {
  if (req.cookies?.session_token) {
    const { authenticate } = require("../middleware/authenticate");
    return authenticate(req, res, next);
  }
  if (req.originalUrl?.startsWith("/api")) {
    return next(new AppError("Խնդրում ենք մուտք գործել", 401));
  }
  return res.redirect("/");
});
// Checks admin role plus IP allowlist and mandatory MFA enrollment for soft-auth routes.
function canUseAdminPrivilege(req) {
  if (!req?.user || req.user.role !== "admin") return false;
  const allowedIps = parseAllowlist(process.env.ADMIN_IP_ALLOWLIST);
  if (allowedIps.length > 0 && !allowedIps.includes(normalizeIp(req.ip))) {
    return false;
  }
  if (isAdminMfaMandatory() && !req.user.mfaEnabledAt) {
    return false;
  }
  return true;
}
exports.canUseAdminPrivilege = canUseAdminPrivilege;

// Soft auth: populates req.user when the session is valid, never blocks.
exports.isLoggedIn = async (req, res, next) => {
  res.locals.user = undefined;
  if (req.cookies?.session_token && req.cookies?.session_sig) {
    try {
      const session = await getSessionFromCookies(req);
      const binding = verifySessionBinding(req, session);
      if (binding.ok) {
        const user = await User.findByPk(session.user_id);
        if (user && !user.disabledAt && !user.deleted) {
          req.user = user;
          res.locals.user = safeUserDTO(user);
        }
      }
    } catch {
    }
  }
  next();
};
// Restrict access to specific roles (role loaded from DB, never JWT payload)
exports.restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new AppError("Not authenticated", 401));
    }
    if (!roles.includes(req.user.role)) {
      logSecurityEvent(
        EVENT.ADMIN_ACCESS_DENIED,
        {
          userId: req.user.id,
          ip: req.ip,
          userAgent: req.headers["user-agent"],
          details: { requiredRoles: roles, userRole: req.user.role },
          req,
        },
        "warn",
      );
      return next(
        new AppError(
          "Դուք իրավասություն չունեք կատարելու այս գործողությունը",
          403,
        ),
      );
    }
    next();
  };
};

// Redirect already-logged-in users away from auth pages
exports.protectUser = (req, res, next) => {
  if (res.locals.user) {
    return res.redirect("/");
  }
  next();
};
exports.disableUser = catchAsync(async (req, res, next) => {
  const user = await User.findByPk(req.params.id);
  if (!user) {
    return next(new AppError("User not found", 404));
  }
  if (user.role === "admin") {
    return next(new AppError("Cannot disable admin users", 403));
  }
  user.disabledAt = new Date();
  user.sessionVersion = (user.sessionVersion || 0) + 1;
  await user.save({ validateBeforeSave: false });
  await revokeAllUserSessions(user.id, "admin_action");
  logSecurityEvent(EVENT.USER_DISABLED, {
    userId: req.user.id,
    ip: req.ip,
    details: { targetUser: user.id, targetEmail: user.email },
    req,
  });
  res.status(200).json({
    status: "success",
    message: "User has been disabled",
  });
});
exports.updatePassword = catchAsync(async (req, res, next) => {
  const user = await User.findByPk(req.user.id, {
    attributes: [
      "id",
      "name",
      "email",
      "password",
      "role",
      "sessionVersion",
      "mfaSecret",
      "mfaEnabledAt",
    ],
  });
  if (!user) {
    return next(new AppError("User not found", 404));
  }
  const passwordCorrect = await user.correctPassword(req.body.passwordCurrent);
  if (!passwordCorrect) {
    logSecurityEvent(
      EVENT.LOGIN_FAILURE,
      {
        userId: user.id,
        ip: req.ip,
        details: {
          reason: "wrong_current_password",
          action: "update_password",
        },
        req,
      },
      "warn",
    );
    recordAbuse(req.ip, "wrong_current_password", 3).catch(() => {});
    const err = new AppError("Ընթացիկ գաղտնաբառը սխալ է", 401);
    err.code = "INVALID_PASSWORD";
    return next(err);
  }
  if (user.mfaEnabledAt) {
    const totpCode = String(req.body?.totpCode || req.body?.code || "");
    const mfaCheck = await require("./mfa").verifyAndConsumeTotp(
      user,
      totpCode,
    );
    if (!mfaCheck.valid) {
      logSecurityEvent(
        EVENT.LOGIN_FAILURE,
        {
          userId: user.id,
          ip: req.ip,
          details: {
            reason: `mfa_${mfaCheck.reason}`,
            action: "update_password",
          },
          req,
        },
        "warn",
      );
      return next(
        new AppError(
          mfaCheck.reason === "replayed"
            ? "Այս կոդն արդեն օգտագործվել է։ Սպասեք հաջորդ կոդին։"
            : "Անհրաժեշտ է վավեր 6-նիշանոց Google Authenticator կոդ։",
          400,
          "MFA_INVALID_CODE",
        ),
      );
    }
    user.mfaVerifiedAt = new Date();
  }
  const updatePolicyProblems = passwordPolicyProblems(req.body.password);
  if (updatePolicyProblems.length > 0) {
    return next(
      new AppError(updatePolicyProblems.join(". "), 400, "WEAK_PASSWORD"),
    );
  }
  if (await user.correctPassword(req.body.password)) {
    return next(
      new AppError(
        "Նոր գաղտնաբառը չի կարող համընկնել ընթացիկ գաղտնաբառի հետ",
        400,
        "PASSWORD_REUSE",
      ),
    );
  }
  user.password = req.body.password;
  await user.save();
  await revokeAllUserSessions(user.id, "password_changed");
  logSecurityEvent(EVENT.PASSWORD_CHANGED, {
    userId: user.id,
    ip: req.ip,
    details: { method: "user_update" },
    req,
  });
  await createSessionAndSetCookies(user, req, res);
  notifyAdmin(user, req, "Գաղտնաբառը փոխվել է", "Ադմինի գաղտնաբառը հաջողությամբ փոխվել է։");
  const fullUser =
    (await User.findByPk(user.id, {
      include: [{ model: DB.models.File, as: "files" }],
    })) || user;
  sendAuthResponse(res, req, {
    user: fullUser,
  });
});

const RESET_TTL_MS = 5 * 60 * 1000;
const RESET_RESEND_COOLDOWN_MS = 60 * 1000;
const RESET_MAX_FAILS_PER_TOKEN = 5;

// The reset link host comes only from server configuration. Falling back to the
// request Origin/Host header would let an attacker poison the emailed link.
function resolveResetBaseUrl() {
  const configured =
    process.env.ADMIN_URL || process.env.FRONTEND_URL || process.env.CLIENT_URL;
  if (configured) return String(configured).trim().replace(/\/+$/, "");
  if (process.env.NODE_ENV === "production") {
    throw new AppError("Reset URL is not configured", 500, "RESET_URL_MISSING");
  }
  return "http://localhost:5173";
}

function hashResetToken(rawToken) {
  return crypto
    .createHash("sha256")
    .update(String(rawToken || "").trim())
    .digest("hex");
}

function invalidResetTokenError(req, reason) {
  // Guessing reset tokens is hostile: five bad guesses block the address.
  recordAbuse(req.ip, `reset_token_${reason}`, 5).catch(() => {});
  logSecurityEvent(
    EVENT.SUSPICIOUS_ACTIVITY,
    {
      ip: req.ip,
      userAgent: req.headers["user-agent"],
      details: { reason: `reset_token_${reason}` },
      req,
    },
    "warn",
  );
  return new AppError(
    "Վերականգնման հղումն անվավեր է կամ ժամկետանց։",
    400,
    "RESET_TOKEN_EXPIRED",
  );
}

async function findResetUser(rawToken, attributes) {
  return User.findOne({
    where: {
      role: "admin",
      disabledAt: null,
      passwordResetToken: hashResetToken(rawToken),
      passwordResetExpires: { [Op.gt]: new Date() },
    },
    ...(attributes ? { attributes } : {}),
  });
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Always answers identically, whether or not the address belongs to the admin,
// so the endpoint cannot be used to discover the admin login.
exports.forgotPassword = catchAsync(async (req, res, next) => {
  const email =
    typeof req.body?.email === "string"
      ? req.body.email.trim().toLowerCase()
      : "";

  if (
    !email ||
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)
  ) {
    return next(new AppError("Խնդրում ենք մուտքագրել վավեր էլ․ հասցե", 400));
  }

  const genericResponse = () =>
    res.status(200).json({
      status: "success",
      message:
        "Եթե նշված էլ․ փոստը համապատասխանում է ադմինիստրատորի հաշվին, վերականգնման հղումը ուղարկվել է։ Հղումը վավեր է 5 րոպե։",
      expiresAt: new Date(Date.now() + RESET_TTL_MS),
    });

  const user = await User.findOne({
    where: { email, role: "admin", disabledAt: null },
  });

  if (!user) {
    recordAbuse(req.ip, "reset_unknown_email", 3).catch(() => {});
    logSecurityEvent(
      EVENT.SUSPICIOUS_ACTIVITY,
      {
        ip: req.ip,
        userAgent: req.headers["user-agent"],
        details: { reason: "reset_requested_unknown_email" },
        req,
      },
      "warn",
    );
    await sleep(150 + Math.floor(Math.random() * 150));
    return genericResponse();
  }

  // Per-account cooldown: stops mailbox flooding and token churn.
  const issuedAgoMs = user.passwordResetExpires
    ? RESET_TTL_MS - (new Date(user.passwordResetExpires).getTime() - Date.now())
    : Infinity;
  if (issuedAgoMs < RESET_RESEND_COOLDOWN_MS) {
    return genericResponse();
  }

  if (!Email.isConfigured()) {
    console.error("[AUTH] password reset requested but SMTP is not configured");
    return genericResponse();
  }

  const baseUrl = resolveResetBaseUrl();
  const resetToken = user.createPasswordResetToken();
  await user.save({ fields: ["passwordResetToken", "passwordResetExpires"] });
  const resetUrl = `${baseUrl}/admin/reset-password/${resetToken}`;

  logSecurityEvent(EVENT.PASSWORD_CHANGED, {
    userId: user.id,
    ip: req.ip,
    userAgent: req.headers["user-agent"],
    details: { action: "password_reset_requested", deliveredVia: "email" },
    req,
  });

  // Sent in the background so response timing does not reveal the account.
  new Email(user, resetUrl)
    .sendPasswordReset()
    .catch(async (err) => {
      console.error("[AUTH] reset email failed:", err?.message || err);
      await User.update(
        { passwordResetToken: null, passwordResetExpires: null },
        { where: { id: user.id } },
      ).catch(() => {});
    });

  return genericResponse();
});

exports.verifyResetToken = catchAsync(async (req, res, next) => {
  const rawToken = String(req.params?.token || "").trim();
  if (!/^[0-9a-f]{64}$/i.test(rawToken)) {
    return next(invalidResetTokenError(req, "malformed"));
  }

  const user = await findResetUser(rawToken, [
    "id",
    "email",
    "passwordResetExpires",
    "mfaEnabledAt",
  ]);
  if (!user) {
    return next(invalidResetTokenError(req, "invalid"));
  }

  res.status(200).json({
    status: "success",
    valid: true,
    email: user.email,
    mfaRequired: Boolean(user.mfaEnabledAt),
    expiresAt: user.passwordResetExpires,
  });
});

exports.resetPassword = catchAsync(async (req, res, next) => {
  const rawToken = String(req.params?.token || "").trim();
  if (!/^[0-9a-f]{64}$/i.test(rawToken)) {
    return next(invalidResetTokenError(req, "malformed"));
  }

  const user = await findResetUser(rawToken);
  if (!user) {
    return next(invalidResetTokenError(req, "invalid"));
  }

  const hashedToken = hashResetToken(rawToken);
  const failKey = `reset_fail:${hashedToken}`;

  const burnToken = async () => {
    await User.update(
      { passwordResetToken: null, passwordResetExpires: null },
      { where: { id: user.id } },
    ).catch(() => {});
  };

  const priorFails = Number(await redis.get(failKey).catch(() => 0)) || 0;
  if (priorFails >= RESET_MAX_FAILS_PER_TOKEN) {
    await burnToken();
    return next(invalidResetTokenError(req, "too_many_attempts"));
  }

  const newEmail =
    typeof req.body?.email === "string"
      ? req.body.email.trim().toLowerCase()
      : user.email;
  const newPassword =
    typeof req.body?.password === "string" ? req.body.password : "";
  const confirmPassword =
    typeof req.body?.confirmPassword === "string"
      ? req.body.confirmPassword
      : newPassword;

  // Second factor: the mailbox alone must not be enough to take over the admin.
  if (user.mfaEnabledAt) {
    const totpCode = String(req.body?.totpCode || "").trim();
    const mfaCheck = await require("./mfa").verifyAndConsumeTotp(user, totpCode);
    if (!mfaCheck.valid) {
      const fails = await redis.incr(failKey).catch(() => 0);
      if (fails === 1) await redis.expire(failKey, 10 * 60).catch(() => {});
      if (fails >= RESET_MAX_FAILS_PER_TOKEN) await burnToken();
      recordAbuse(req.ip, "reset_mfa_failure", 5).catch(() => {});
      logSecurityEvent(
        EVENT.LOGIN_FAILURE,
        {
          userId: user.id,
          ip: req.ip,
          details: { reason: `mfa_${mfaCheck.reason}`, action: "password_reset" },
          req,
        },
        "warn",
      );
      return next(
        new AppError(
          "Անհրաժեշտ է վավեր 6-նիշանոց Google Authenticator կոդ։",
          400,
          "MFA_INVALID_CODE",
        ),
      );
    }
  }

  if (
    !newEmail ||
    newEmail.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(newEmail)
  ) {
    return next(new AppError("Խնդրում ենք մուտքագրել վավեր նոր էլ․ հասցե", 400));
  }

  const policyProblems = passwordPolicyProblems(newPassword);
  if (policyProblems.length > 0) {
    return next(new AppError(policyProblems.join(". "), 400, "WEAK_PASSWORD"));
  }

  if (newPassword !== confirmPassword) {
    return next(new AppError("Գաղտնաբառերը չեն համընկնում", 400));
  }

  if (newEmail !== user.email) {
    const conflict = await User.findOne({
      where: { email: newEmail, id: { [Op.ne]: user.id } },
    });
    if (conflict) {
      return next(
        new AppError("Այս էլ․ հասցեն արդեն օգտագործվում է", 409, "EMAIL_IN_USE"),
      );
    }
  }

  const hashedPassword = await hashPassword(newPassword);
  // Single-use: the token is consumed atomically with the password change; if a
  // parallel request already consumed it, no row matches and nothing is changed.
  const [changed] = await User.update(
    {
      email: newEmail,
      password: hashedPassword,
      passwordChangedAt: new Date(),
      passwordResetToken: null,
      passwordResetExpires: null,
      sessionVersion: (user.sessionVersion || 0) + 1,
    },
    { where: { id: user.id, passwordResetToken: hashedToken } },
  );
  if (!changed) {
    return next(invalidResetTokenError(req, "reused"));
  }
  await redis.del(failKey).catch(() => {});

  await revokeAllUserSessions(user.id, "password_reset");

  if (DB.models.LoginAttempt) {
    await DB.models.LoginAttempt.destroy({
      where: { identifier: { [Op.in]: [user.email, newEmail] } },
    }).catch(() => {});
  }

  logSecurityEvent(EVENT.PASSWORD_CHANGED, {
    userId: user.id,
    ip: req.ip,
    userAgent: req.headers["user-agent"],
    details: { method: "email_reset_link", emailChanged: newEmail !== user.email },
    req,
  });

  notifyAdmin(
    { ...user.get(), email: newEmail },
    req,
    "Մուտքի տվյալները վերականգնվել են",
    "Ադմինի լոգինն ու գաղտնաբառը վերականգնվել են reset հղմամբ։",
  );
  if (newEmail !== user.email) {
    notifyAdmin(user, req, "Ադմինի էլ․ հասցեն փոխվել է", `Նոր հասցեն՝ ${newEmail}։`);
  }

  res.status(200).json({
    status: "success",
    message:
      "Նոր լոգինն ու գաղտնաբառը հաջողությամբ պահպանվեցին։ Կարող եք մուտք գործել։",
  });
});
