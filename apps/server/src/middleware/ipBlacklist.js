'use strict';
// IP auto-block: tracks abusive behaviour per IP and blocks repeat offenders.
// Abuse signals (rate-limit hits, bot UA hits, malicious payloads) increment a
// counter; crossing the threshold writes a block key with a cooldown TTL.
const redis = require('../utils/redisClient');
const { logSecurityEvent, EVENT } = require('../utils/securityLogger');
const { isPrivateIP } = require('../security/trustProxy');
const { normalizeIp, parseAllowlist } = require('./adminIpAllowlist');

// Thresholds: how much abuse is tolerated before an IP is blocked.
const ABUSE_WINDOW_SECONDS = 10 * 60; // rolling window for counting strikes
const ABUSE_THRESHOLD = 25; // strikes within the window that trigger a block
const BLOCK_SECONDS = 30 * 60; // how long a blocked IP stays blocked
// Repeat offenders: every further block inside 24h escalates to a 24h block.
const REPEAT_BLOCK_SECONDS = 24 * 60 * 60;
const OFFENCE_KEY_PREFIX = 'ipoffence:';
const OFFENCE_WINDOW_SECONDS = 24 * 60 * 60;
const ABUSE_KEY_PREFIX = 'ipabuse:';
const BLOCK_KEY_PREFIX = 'ipblock:';

const abuseKey = (ip) => `${ABUSE_KEY_PREFIX}${ip}`;
const blockKey = (ip) => `${BLOCK_KEY_PREFIX}${ip}`;

// Private/loopback addresses are never blocked: they are the proxy itself or
// local development traffic, and blocking them would take the server down.
// SECURITY_IP_ALLOWLIST (comma separated) lets the owner never self-block.
function isBlockable(ip) {
  if (!ip || isPrivateIP(ip)) return false;
  return !parseAllowlist(process.env.SECURITY_IP_ALLOWLIST).includes(normalizeIp(ip));
}

// First offence: BLOCK_SECONDS; any repeat within 24h: 24 hours.
async function escalatedTtl(ip, baseTtl) {
  const key = `${OFFENCE_KEY_PREFIX}${ip}`;
  const offences = await redis.incr(key);
  if (offences === 1) await redis.expire(key, OFFENCE_WINDOW_SECONDS);
  return offences >= 2 ? Math.max(baseTtl, REPEAT_BLOCK_SECONDS) : baseTtl;
}

/**
 * Records one abuse strike for an IP. When the strike count within the window
 * reaches the threshold, the IP is blocked for BLOCK_SECONDS.
 * Never throws: an unreachable cache must not break request handling.
 */
async function recordAbuse(ip, reason, weight = 1) {
  if (!isBlockable(ip)) return;
  try {
    const key = abuseKey(ip);
    const w = Math.max(1, Math.round(weight));
    const strikes = await redis.incrBy(key, w);
    if (strikes === w) {
      await redis.expire(key, ABUSE_WINDOW_SECONDS);
    }
    if (strikes >= ABUSE_THRESHOLD) {
      const ttl = await escalatedTtl(ip, BLOCK_SECONDS);
      await redis.set(blockKey(ip), reason || 'abuse', { EX: ttl });
      await redis.del(key);
      logSecurityEvent(
        EVENT.SUSPICIOUS_ACTIVITY,
        { ip, details: { reason: 'ip_blocked', trigger: reason, strikes } },
        'warn',
      );
    }
  } catch {
    // Cache failure: fail open for the block list (availability over blocking).
  }
}

/** Blocks an IP immediately, bypassing the strike counter. */
async function blockIp(ip, reason, ttlSeconds = BLOCK_SECONDS) {
  if (!isBlockable(ip)) return;
  try {
    const ttl = await escalatedTtl(ip, ttlSeconds);
    await redis.set(blockKey(ip), reason || 'manual', { EX: ttl });
    logSecurityEvent(
      EVENT.SUSPICIOUS_ACTIVITY,
      { ip, details: { reason: 'ip_blocked', trigger: reason, manual: true } },
      'warn',
    );
  } catch {
    // Best effort only.
  }
}

/** Returns true when the IP is currently blocked. */
async function isBlocked(ip) {
  if (!isBlockable(ip)) return false;
  try {
    return Boolean(await redis.get(blockKey(ip)));
  } catch {
    // Fail open: a cache outage should not lock out every client.
    return false;
  }
}

/** Middleware: reject blocked IPs with 403 before any route handler runs. */
function ipBlockGuard(req, res, next) {
  const ip = req.ip;
  isBlocked(ip)
    .then((blocked) => {
      if (!blocked) return next();
      logSecurityEvent(
        EVENT.SUSPICIOUS_ACTIVITY,
        { ip, details: { reason: 'blocked_ip_rejected' }, req },
        'warn',
      );
      res.status(403).json({
        status: 'fail',
        error: 'ip_blocked',
        message: 'Your address has been blocked due to abusive behaviour.',
      });
    })
    .catch(() => next());
}

module.exports = {
  ipBlockGuard,
  recordAbuse,
  blockIp,
  isBlocked,
  ABUSE_THRESHOLD,
  BLOCK_SECONDS,
};
