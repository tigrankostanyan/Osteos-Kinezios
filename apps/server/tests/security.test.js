"use strict";

const KEY = "a".repeat(64);

jest.mock("../src/utils/securityLogger", () => ({
  logSecurityEvent: jest.fn(),
  EVENT: new Proxy({}, { get: (_t, p) => String(p) }),
}));

function makeRedis() {
  const store = new Map();
  return {
    store,
    incr: jest.fn(async (k) => {
      const v = (store.get(k) || 0) + 1;
      store.set(k, v);
      return v;
    }),
    incrBy: jest.fn(async (k, n) => {
      const v = (store.get(k) || 0) + n;
      store.set(k, v);
      return v;
    }),
    expire: jest.fn(async () => 1),
    set: jest.fn(async (k, v, o) => {
      store.set(k, v);
      store.ttl = { ...(store.ttl || {}), [k]: o?.EX };
      return "OK";
    }),
    get: jest.fn(async (k) => store.get(k) ?? null),
    del: jest.fn(async (k) => store.delete(k)),
  };
}

describe("ipBlacklist", () => {
  let redis;
  let ip;
  beforeEach(() => {
    jest.resetModules();
    redis = makeRedis();
    jest.doMock("../src/utils/redisClient", () => redis);
    delete process.env.SECURITY_IP_ALLOWLIST;
    ip = require("../src/middleware/ipBlacklist");
  });

  test("weighted strikes block an IP once the threshold is crossed", async () => {
    for (let i = 0; i < 8; i++) await ip.recordAbuse("8.8.8.8", "login_failure", 3);
    expect(await ip.isBlocked("8.8.8.8")).toBe(false); // 24 < 25
    await ip.recordAbuse("8.8.8.8", "login_failure", 3);
    expect(await ip.isBlocked("8.8.8.8")).toBe(true);
  });

  test("a repeat offence inside 24h escalates the block to 24 hours", async () => {
    await ip.blockIp("8.8.4.4", "first");
    expect(redis.store.ttl["ipblock:8.8.4.4"]).toBe(30 * 60);
    await ip.blockIp("8.8.4.4", "second");
    expect(redis.store.ttl["ipblock:8.8.4.4"]).toBe(24 * 60 * 60);
  });

  test("private and allowlisted addresses are never blocked", async () => {
    await ip.blockIp("10.0.0.5", "x");
    await ip.blockIp("127.0.0.1", "x");
    process.env.SECURITY_IP_ALLOWLIST = "9.9.9.9";
    await ip.blockIp("9.9.9.9", "x");
    expect(await ip.isBlocked("10.0.0.5")).toBe(false);
    expect(await ip.isBlocked("9.9.9.9")).toBe(false);
  });
});

describe("turnstile middleware", () => {
  let verifyTurnstile;
  let recordAbuse;
  const run = async (body) => {
    const req = { body, ip: "8.8.8.8", headers: {} };
    const next = jest.fn();
    await verifyTurnstile(req, {}, next);
    return { req, err: next.mock.calls[0]?.[0] };
  };
  beforeEach(() => {
    jest.resetModules();
    recordAbuse = jest.fn(async () => {});
    jest.doMock("../src/middleware/ipBlacklist", () => ({ recordAbuse }));
    verifyTurnstile = require("../src/middleware/turnstile").verifyTurnstile;
    delete process.env.TURNSTILE_SECRET_KEY;
    global.fetch = jest.fn();
  });
  afterEach(() => {
    delete process.env.TURNSTILE_SECRET_KEY;
  });

  test("is a pass-through when not configured and strips the token", async () => {
    const { req, err } = await run({ turnstileToken: "t".repeat(20), name: "A" });
    expect(err).toBeUndefined();
    expect(req.body.turnstileToken).toBeUndefined();
    expect(global.fetch).not.toHaveBeenCalled();
  });

  test("rejects a missing token and records a strike when configured", async () => {
    process.env.TURNSTILE_SECRET_KEY = "secret";
    const { err } = await run({ name: "A" });
    expect(err.statusCode).toBe(400);
    expect(recordAbuse).toHaveBeenCalled();
  });

  test("accepts a token Cloudflare approves, rejects one it refuses", async () => {
    process.env.TURNSTILE_SECRET_KEY = "secret";
    global.fetch.mockResolvedValueOnce({ json: async () => ({ success: true }) });
    expect((await run({ turnstileToken: "t".repeat(20) })).err).toBeUndefined();
    global.fetch.mockResolvedValueOnce({ json: async () => ({ success: false }) });
    expect((await run({ turnstileToken: "t".repeat(20) })).err.statusCode).toBe(400);
  });

  test("fails closed when verification is unreachable", async () => {
    process.env.TURNSTILE_SECRET_KEY = "secret";
    global.fetch.mockRejectedValueOnce(new Error("network"));
    expect((await run({ turnstileToken: "t".repeat(20) })).err.statusCode).toBe(503);
  });
});

describe("PII field encryption", () => {
  beforeEach(() => {
    jest.resetModules();
    process.env.PII_ENCRYPTION_KEY = KEY;
  });

  function build() {
    const { Sequelize, DataTypes } = require("sequelize");
    const con = new Sequelize("mysql://u:p@localhost/x", { logging: false });
    return require("../src/models/inquiry")(con, DataTypes);
  }

  test("stores ciphertext, reads plaintext, tolerates legacy rows", () => {
    const Inquiry = build();
    const row = Inquiry.build({ id: "1", phone: "055123456", question: "Back pain" });
    expect(row.getDataValue("question")).toMatch(/^enc:v1:/);
    expect(row.getDataValue("question")).not.toContain("Back pain");
    expect(row.question).toBe("Back pain");
    row.setDataValue("phone", "099000000");
    expect(row.phone).toBe("099000000");
  });
});

describe("password policy and proxy config", () => {
  test("rejects short and common passwords", () => {
    const { passwordPolicyProblems } = require("../src/utils/password");
    expect(passwordPolicyProblems("short").length).toBeGreaterThan(0);
    expect(passwordPolicyProblems("password123").length).toBeGreaterThan(0);
    expect(passwordPolicyProblems("c0rrect-horse-battery")).toEqual([]);
  });

  test("TRUST_PROXY override accepts a hop count or a list", () => {
    const { trustProxy } = require("../src/security/trustProxy");
    process.env.TRUST_PROXY = "2";
    expect(trustProxy()).toBe(2);
    process.env.TRUST_PROXY = "1.2.3.4, 10.0.0.0/8";
    expect(trustProxy()).toEqual(["1.2.3.4", "10.0.0.0/8"]);
    delete process.env.TRUST_PROXY;
  });
});
