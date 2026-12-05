const routes = require("../routes");
const DB = require("../models");
const redis = require("./redisClient");
const { getMetrics } = require("./metrics");

module.exports = function api(app) {
  try {
    app.get("/api/v1/health", async (req, res) => {
      let dbOk = false;
      try {
        await Promise.race([
          DB.con.authenticate(),
          new Promise((_, reject) =>
            setTimeout(() => reject(new Error("db_ping_timeout")), 3000),
          ),
        ]);
        dbOk = true;
      } catch {
        dbOk = false;
      }

      let redisStatus = "in-memory";
      let redisOk = true;
      if (process.env.NODE_ENV === "production" || process.env.REDIS_URL || process.env.REDIS_SOCKET) {
        try {
          const pong = await Promise.race([
            redis.ping(),
            new Promise((_, reject) =>
              setTimeout(() => reject(new Error("redis_ping_timeout")), 3000),
            ),
          ]);
          redisOk = pong === "PONG";
          redisStatus = redisOk ? "connected" : "degraded";
        } catch {
          redisOk = false;
          redisStatus = "disconnected";
        }
      }

      const healthy = dbOk && redisOk;
      const body = {
        status: healthy ? "ok" : "degraded",
        service: "kinezo-api",
        db: dbOk ? "connected" : "disconnected",
        redis: redisStatus,
        timestamp: new Date().toISOString(),
      };
      if (process.env.NODE_ENV !== "production") {
        body.uptimeSec = Math.round(process.uptime());
        body.metrics = getMetrics();
      }
      res.status(healthy ? 200 : 503).json(body);
    });

    const regs = [
      ["/api/v1/user", routes.user, "user"],
      ["/api/v1/auth", routes.auth, "auth"],
      ["/api/v1/image", routes.image, "image"],
      ["/api/v1/site-settings", routes.siteSetting, "siteSetting"],
      ["/api/v1/services", routes.clinicService, "clinicService"],
      ["/api/v1/consultations", routes.consultation, "consultation"],
      ["/api/v1/testimonials", routes.testimonial, "testimonial"],
      ["/api/v1/faq", routes.faq, "faq"],
      ["/api/v1/bookings", routes.booking, "booking"],
      ["/api/v1/inquiries", routes.inquiry, "inquiry"],
    ];
    for (const [routePath, router, name] of regs) {
      if (typeof router !== "function") {
        console.error(`[API] skipped ${name}: expected function, got ${typeof router}`);
        continue;
      }
      app.use(routePath, router);
    }
  } catch (e) {
    console.error("[API] registration error:", e);
    throw e;
  }
};
