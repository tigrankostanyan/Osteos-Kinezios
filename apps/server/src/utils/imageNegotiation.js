const fs = require("fs");
const path = require("path");

/**
 * Content-negotiates AVIF/WebP siblings for legacy .png/.jpg/.jpeg image URLs.
 * If the client accepts AVIF or WebP and a matching sibling file exists under
 * `publicImagesDir`, serves the lighter format directly; otherwise falls through.
 */
function createImageNegotiationMiddleware(publicImagesDir) {
  const rootDir = path.resolve(publicImagesDir);

  return (req, res, next) => {
    if (req.method !== "GET" && req.method !== "HEAD") return next();
    if (!/\.(png|jpe?g)$/i.test(req.path)) return next();

    const accept = req.headers.accept || "";
    const candidates = [];
    if (accept.includes("image/avif")) {
      candidates.push({ ext: ".avif", type: "image/avif" });
    }
    if (accept.includes("image/webp")) {
      candidates.push({ ext: ".webp", type: "image/webp" });
    }
    if (candidates.length === 0) return next();

    const basePath = req.path.replace(/\.(png|jpe?g)$/i, "");
    for (const candidate of candidates) {
      const resolved = path.resolve(rootDir, `.${basePath}${candidate.ext}`);
      if (resolved.startsWith(rootDir + path.sep) && fs.existsSync(resolved)) {
        res.setHeader("Vary", "Accept");
        res.setHeader("Content-Type", candidate.type);
        res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
        res.setHeader("X-Content-Type-Options", "nosniff");
        return res.sendFile(resolved);
      }
    }

    return next();
  };
}

module.exports = createImageNegotiationMiddleware;
