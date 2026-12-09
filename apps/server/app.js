const path = require("path");
const dotenv = require("dotenv");
process.env.UV_THREADPOOL_SIZE = 32;
dotenv.config({ path: path.join(__dirname, ".env") });

const crypto = require("crypto");
const security = require("./src/security");
const redis = require("./src/utils/redisClient");
const Server = require("./src/utils/server");
const Api = require("./src/utils/api");
const limiters = require("./src/utils/limiter");
const ipBlacklist = require("./src/middleware/ipBlacklist");
const express = require("express");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");
const compression = require("compression");
const { deceptionMiddleware } = require("./src/middleware/deception");
const ctrls = require("./src/controllers");
const globalErrorHandler = ctrls.error;
const metrics = require("./src/utils/metrics");
const { requestLogMiddleware } = require("./src/utils/logger");
const createImageNegotiation = require("./src/utils/imageNegotiation");
const AppError = require("./src/utils/appError");

const app = express();
app.disable("x-powered-by");

app.set("trust proxy", security.trustProxy());

// Correlation ID on every request/response for structured logs and support tickets.
app.use((req, res, next) => {
  const incoming = req.headers["x-request-id"];
  const id =
    typeof incoming === "string" && /^[a-zA-Z0-9_-]{8,64}$/.test(incoming.trim())
      ? incoming.trim()
      : crypto.randomUUID();
  req.correlationId = id;
  res.setHeader("X-Request-Id", id);
  next();
});

app.use(security.helmet);
app.use((req, res, next) => {
  res.setHeader(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=(), payment=()",
  );
  next();
});
app.use(security.cors);
app.use(security.corsErrorHandler);

const staticOptions = {
  etag: true,
  maxAge: "1y",
  immutable: true,
  setHeaders: (res) => res.setHeader("X-Content-Type-Options", "nosniff"),
};

const publicDir = path.join(__dirname, "public");
const publicImagesDir = path.join(publicDir, "images");

// Content-negotiate AVIF/WebP siblings & serve static public/
app.use(["/images", "/api/images"], createImageNegotiation(publicImagesDir));
app.use(["/", "/api"], express.static(publicDir, staticOptions));

// Reject IPs that have been auto-blocked for abusive behaviour.
app.use(ipBlacklist.ipBlockGuard);
// Deception layer
app.use(deceptionMiddleware);

app.use(
  compression({
    level: 4,
    threshold: 1024,
    filter: (req, res) => {
      if (req.headers["x-no-compression"]) {
        return false;
      }
      return compression.filter(req, res);
    },
  }),
);
app.use(metrics.middleware);
app.use(requestLogMiddleware);

app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: true, limit: "100kb" }));

app.use(security.mongoSanitize);
app.use(security.xss);
app.use(security.hpp);
app.use(security.preventPrototypePollution);
app.set("etag", "strong");
app.use(cookieParser());

const PUBLIC_CACHEABLE_API_PREFIXES = [
  "/api/v1/services",
  "/api/v1/consultations",
  "/api/v1/testimonials",
  "/api/v1/site-settings",
  "/api/v1/faq",
];

function isPublicCacheableCatalogRequest(req) {
  if (req.method !== "GET" && req.method !== "HEAD") return false;
  if (req.cookies?.session_token) return false;
  if (req.query?.includeInactive === "true") return false;
  if (req.path === "/api/v1/site-settings/admin") return false;
  return PUBLIC_CACHEABLE_API_PREFIXES.some(
    (prefix) => req.path === prefix || req.path.startsWith(`${prefix}/`),
  );
}

// Must run after the cookie parser. Skip minting Set-Cookie: _csrf.
app.use((req, res, next) => {
  if (isPublicCacheableCatalogRequest(req)) {
    return next();
  }
  return security.generateCsrfToken(req, res, next);
});

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

if (process.env.NODE_ENV === "development") app.use(morgan("dev"));

// Rate tiers
const { botDetector, generalLimiter } = require("./src/middleware/rateLimiter");
app.use("/api", limiters.apiLimiter);
app.use("/api", generalLimiter);
// Reject known bots/scanners
app.use("/api", botDetector);

app.use((req, res, next) => {
  req.time = Date.now();
  next();
});

app.use((req, res, next) => {
  if (req.originalUrl.startsWith("/api")) {
    res.set(
      "Cache-Control",
      isPublicCacheableCatalogRequest(req)
        ? "public, max-age=30, stale-while-revalidate=300"
        : "no-store",
    );
  }
  next();
});

app.use((req, res, next) => {
  if (
    !redis ||
    req.originalUrl.startsWith("/api") ||
    req.originalUrl.startsWith("/admin") ||
    !req.accepts("html")
  ) {
    return next();
  }
  const dateKey = new Date().toISOString().slice(0, 10);
  const ip = req.ip || "";
  const ua = req.headers["user-agent"] || "";
  const fingerprint = crypto
    .createHash("sha256")
    .update(`${ip}|${ua}`)
    .digest("hex");
  redis.sAdd(`visitors:${dateKey}`, fingerprint).catch(() => { });
  redis.incr(`visits:${dateKey}`).catch(() => { });
  redis.expire(`visitors:${dateKey}`, 3 * 24 * 60 * 60).catch(() => { });
  redis.expire(`visits:${dateKey}`, 3 * 24 * 60 * 60).catch(() => { });
  next();
});

app.use(security.timeoutHandler);

Api(app);

app.use(security.timeoutErrorHandler);
app.use(security.csrfErrorHandler);

app.all("*", (req, res, next) => {
  if (req.originalUrl.startsWith("/api")) {
    return next(
      new AppError(
        `Հնարավոր չէ գտնել ${req.originalUrl}-ը այս սերվերի վրա!`,
        404,
      ),
    );
  }
  return res.status(404).json({
    status: "fail",
    message: "Not found",
  });
});

app.use(globalErrorHandler);
module.exports = app;

if (
  require.main === module ||
  (!process.env.JEST_WORKER_ID && process.env.NODE_ENV !== "test")
) {
  Server(app);
}