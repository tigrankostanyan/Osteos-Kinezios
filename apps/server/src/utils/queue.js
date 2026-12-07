"use strict";

const Email = require("./Email");

// Lightweight non-blocking in-memory background job runner with exponential backoff retries.
const pendingTimers = new Set();

function scheduleRetry(fn, delayMs) {
  const t = setTimeout(() => {
    pendingTimers.delete(t);
    fn();
  }, delayMs);
  if (typeof t.unref === "function") t.unref();
  pendingTimers.add(t);
}

async function runJob(name, data) {
  if (name === "sendEmail" || data?.type === "sendEmail") {
    const { user, url, data: emailData, template, subject } = data || {};
    const emailService = new Email(user, url, emailData);
    await emailService.send(template, subject);
  }
}

const jobQueue = {
  async add(name, data, options = {}) {
    const maxAttempts = Math.max(1, Number(options.attempts) || 1);
    const baseDelay = Math.max(250, Number(options.backoff?.delay) || 2000);
    const isExponential = options.backoff?.type === "exponential";

    const execute = (attempt) => {
      Promise.resolve()
        .then(() => runJob(name, data))
        .catch((err) => {
          if (attempt < maxAttempts) {
            const delay = isExponential ? baseDelay * 2 ** (attempt - 1) : baseDelay;
            scheduleRetry(() => execute(attempt + 1), delay);
          } else if (process.env.NODE_ENV !== "test") {
            console.error(`[Queue] Job "${name}" failed after ${attempt} attempts:`, err?.message || err);
          }
        });
    };

    // Run asynchronously on next tick so callers are never blocked
    setImmediate(() => execute(1));
    return { id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, name };
  },

  async close() {
    for (const t of pendingTimers) {
      clearTimeout(t);
    }
    pendingTimers.clear();
  },

  on() {},
};

module.exports = { jobQueue };
