// Error controller: converts thrown errors into HTTP responses
const AppError = require("../utils/appError");
const { logJson } = require("../utils/logger");
const { sendTelegramMessage } = require("../utils/notify");
const { isDbUnavailableError } = require("../utils/dbUnavailable");
const { escape } = require("html-escaper");

const DEFAULT_SERVER_ERROR_MSG =
  "Տեղի ունեցավ սերվերի սխալ։ Խնդրում ենք փորձել մի փոքր ուշ։";

const handleJWTError = () =>
  new AppError("Մուտքի սեսիան անվավեր է։ Խնդրում ենք կրկին մուտք գործել։", 401, "INVALID_TOKEN");

const handleJWTExpiredError = () =>
  new AppError("Մուտքի սեսիան ավարտվել է։ Խնդրում ենք կրկին մուտք գործել։", 401, "TOKEN_EXPIRED");

const handleDbUnavailableError = () =>
  new AppError(
    "Տվյալների բազայի հետ կապը ժամանակավորապես անհասանելի է։ Փորձեք մի փոքր ուշ։",
    503,
    "DB_UNAVAILABLE",
  );

const handleSequelizeValidationError = (err) => {
  const errors =
    err.errors
      ?.map((e) => {
        if (e.path === "phone")
          return "Հեռախոսահամարը պետք է լինի 0xxxxxxxx կամ +374 xx xxxxxx";
        return e.message;
      })
      .join(". ") || err.message;
  return new AppError(`Տվյալների ստուգման սխալ․ ${errors}`, 400, "VALIDATION_ERROR");
};

const handleSequelizeUniqueConstraintError = (err) => {
  const field = err.errors?.[0]?.path || "տվյալը";
  return new AppError(
    `Նշված արժեքը (${field}) արդեն գրանցված է։ Օգտագործեք այլ արժեք։`,
    400,
    "DUPLICATE_VALUE",
  );
};

const handleSequelizeForeignKeyConstraintError = () =>
  new AppError(
    "Կապակցված տվյալը բացակայում է կամ օգտագործվում է։ Ստուգեք մուտքագրված տվյալները։",
    400,
    "FOREIGN_KEY_ERROR",
  );

const handleTimeoutError = () =>
  new AppError(
    "Սերվերի պատասխանի ժամանակը սպառվեց։ Խնդրում ենք փորձել կրկին։",
    503,
    "REQUEST_TIMEOUT",
  );

function normalizeKnownError(err) {
  let error = {
    ...err,
    name: err.name,
    message: err.message,
    stack: err.stack,
    code: err.code,
    statusCode: err.statusCode || 500,
    status: err.status || "error",
    isOperational: err.isOperational,
    errors: err.errors,
    parent: err.parent,
    original: err.original,
  };
  if (isDbUnavailableError(error)) {
    logJson("error", "db_unavailable", {
      errorName: error.name,
      errorCode: error.code || error.parent?.code || error.original?.code,
      errorMessage: error.message,
    });
    return handleDbUnavailableError();
  }
  if (error.timeout || error.code === "ETIMEDOUT") {
    return handleTimeoutError();
  }
  if (error.name === "SequelizeUniqueConstraintError") {
    return handleSequelizeUniqueConstraintError(error);
  }
  if (error.name === "SequelizeValidationError") {
    return handleSequelizeValidationError(error);
  }
  if (error.name === "SequelizeForeignKeyConstraintError") {
    return handleSequelizeForeignKeyConstraintError(error);
  }
  if (error.name === "JsonWebTokenError") {
    return handleJWTError();
  }
  if (error.name === "TokenExpiredError") {
    return handleJWTExpiredError();
  }
  return error;
}

const sendNonApiError = (req, res, statusCode, message) => {
  if (req.accepts("json") && !req.accepts("html")) {
    return res.status(statusCode).json({
      status: statusCode >= 500 ? "error" : "fail",
      message,
    });
  }
  return res.status(statusCode).type("text/plain").send(message);
};

const sendErrorDev = (normalizedErr, rawErr, req, res) => {
  const safeMessage = normalizedErr.isOperational
    ? normalizedErr.message
    : DEFAULT_SERVER_ERROR_MSG;

  if (req.originalUrl.startsWith("/api")) {
    return res.status(normalizedErr.statusCode).json({
      status: normalizedErr.status,
      code: normalizedErr.code || "INTERNAL_ERROR",
      correlationId: req.correlationId,
      message: safeMessage,
      debugMessage: rawErr.message,
      error: rawErr,
      stack: rawErr.stack,
    });
  }
  return sendNonApiError(req, res, normalizedErr.statusCode, safeMessage);
};

// Production: never leak error details for unknown errors
const sendErrorProd = (err, req, res) => {
  if (req.originalUrl.startsWith("/api")) {
    if (err.isOperational) {
      return res.status(err.statusCode).json({
        status: err.status,
        code: err.code || "ERROR",
        correlationId: req.correlationId,
        message: err.message,
      });
    }
    logJson("error", "unhandled_api_error", {
      correlationId: req.correlationId,
      method: req.method,
      path: req.path,
      errorName: err.name,
      errorMessage: err.message,
      stack: err.stack,
    });
    if (process.env.NODE_ENV === "production" && process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID) {
      sendTelegramMessage(
        `<b>🚨 Server 500 Error</b>\nPath: <code>${escape(req.method)} ${escape(req.path)}</code>\nID: <code>${escape(req.correlationId || "-")}</code>\nMsg: ${escape(String(err.message || "Internal error").slice(0, 200))}`,
      ).catch(() => {});
    }
    return res.status(500).json({
      status: "error",
      code: "INTERNAL_SERVER_ERROR",
      correlationId: req.correlationId,
      message: DEFAULT_SERVER_ERROR_MSG,
    });
  }
  if (err.isOperational) {
    return sendNonApiError(req, res, err.statusCode, err.message);
  }
  console.error("ERROR 💥", err);
  return sendNonApiError(
    req,
    res,
    err.statusCode,
    DEFAULT_SERVER_ERROR_MSG,
  );
};

// Error handler middleware: normalize error and route to dev/prod handlers
module.exports = (err, req, res, next) => {
  if (res.headersSent) return next(err);
  err.statusCode = err.statusCode || 500;
  err.status = err.status || "error";
  const normalized = normalizeKnownError(err);
  if (process.env.NODE_ENV === "development") {
    sendErrorDev(normalized, err, req, res);
  } else {
    sendErrorProd(normalized, req, res);
  }
};
