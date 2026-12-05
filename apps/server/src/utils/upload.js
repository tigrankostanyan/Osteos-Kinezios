const fileUpload = require("express-fileupload");
const AppError = require("./appError");
const security = require("../security");

const fileUploadParser = fileUpload({
  limits: {
    fileSize: 10 * 1024 * 1024,
    fields: 100,
    fieldSize: 100 * 1024,
    files: 10,
  },
  abortOnLimit: true,
  limitHandler: (req, res) => {
    if (!res.headersSent) {
      res.status(413).json({
        status: "fail",
        code: "FILE_TOO_LARGE",
        message: "File is too large. Maximum size is 10 MB.",
      });
    }
  },
});

// Scoped multipart parser + post-parse sanitizers for authenticated admin upload routes only.
const adminUploadMiddleware = [
  fileUploadParser,
  security.mongoSanitize,
  security.xss,
  security.hpp,
  security.preventPrototypePollution,
];

// Upload results may carry a per-field message object; flatten to one string.
function uploadErrorMessage(result) {
  if (!result || result.status === "success") return null;
  const { message } = result;
  if (message && typeof message === "object") {
    return Object.values(message).join(" ");
  }
  return message;
}

// Throws a 400 AppError when the File helper reports a failed upload.
function throwIfUploadFailed(result, fallback) {
  const message = uploadErrorMessage(result);
  if (message === null) return;
  throw new AppError(message || fallback, 400);
}

module.exports = {
  adminUploadMiddleware,
  uploadErrorMessage,
  throwIfUploadFailed,
};
