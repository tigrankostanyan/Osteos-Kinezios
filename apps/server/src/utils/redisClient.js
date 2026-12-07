"use strict";

// Fast in-memory LRU/TTL store (no external Redis server required).
const MAX_KEYS = 5000;

const memoryStore = {
  store: new Map(),
  timers: new Map(),
  isOpen: true,

  _clearTimer(key) {
    const existing = this.timers.get(key);
    if (existing) {
      clearTimeout(existing);
      this.timers.delete(key);
    }
  },

  _setTimer(key, seconds) {
    this._clearTimer(key);
    if (!Number.isFinite(seconds) || seconds <= 0) {
      this.store.delete(key);
      return;
    }
    const ms = Math.min(seconds * 1000, 2_147_483_647);
    const t = setTimeout(() => {
      this.timers.delete(key);
      this.store.delete(key);
    }, ms);
    if (typeof t.unref === "function") t.unref();
    this.timers.set(key, t);
  },

  _touch(key, value) {
    // Refresh insertion order for true LRU eviction
    if (this.store.has(key)) {
      this.store.delete(key);
    } else if (this.store.size >= MAX_KEYS) {
      const oldestKey = this.store.keys().next().value;
      if (oldestKey !== undefined) {
        this._clearTimer(oldestKey);
        this.store.delete(oldestKey);
      }
    }
    this.store.set(key, value);
  },

  async connect() {
    return "OK";
  },

  async get(key) {
    if (!this.store.has(key)) return null;
    const val = this.store.get(key);
    // Move to most-recently-used position
    this.store.delete(key);
    this.store.set(key, val);
    return val;
  },

  async set(key, value, options = {}) {
    if (options.NX && this.store.has(key)) {
      return null;
    }
    this._clearTimer(key);
    this._touch(key, value);
    if (options.EX) {
      this._setTimer(key, options.EX);
    }
    return "OK";
  },

  async del(key) {
    this._clearTimer(key);
    this.store.delete(key);
  },

  async getDel(key) {
    const val = this.store.has(key) ? this.store.get(key) : null;
    this._clearTimer(key);
    this.store.delete(key);
    return val;
  },

  async flushAll() {
    for (const t of this.timers.values()) clearTimeout(t);
    this.timers.clear();
    this.store.clear();
  },

  async sAdd(key, value) {
    let set = this.store.get(key);
    if (!(set instanceof Set)) {
      set = new Set();
      this._touch(key, set);
    }
    set.add(value);
    return set.size;
  },

  async incr(key) {
    return this.incrBy(key, 1);
  },

  async incrBy(key, delta) {
    const current = Number(this.store.get(key)) || 0;
    const next = current + (Number(delta) || 0);
    this._touch(key, next);
    return next;
  },

  async expire(key, seconds) {
    if (!this.store.has(key)) return 0;
    this._setTimer(key, seconds);
    return 1;
  },

  async zAdd(key, entries) {
    let zset = this.store.get(key);
    if (!(zset instanceof Map)) {
      zset = new Map();
      this._touch(key, zset);
    }
    const list = Array.isArray(entries) ? entries : [entries];
    for (const item of list) {
      if (item && item.value !== undefined) {
        zset.set(String(item.value), Number(item.score) || 0);
      }
    }
    return zset.size;
  },

  async zRemRangeByScore(key, min, max) {
    const zset = this.store.get(key);
    if (!(zset instanceof Map)) return 0;
    const minNum = min === "-inf" ? -Infinity : Number(min);
    const maxNum = max === "+inf" ? Infinity : Number(max);
    let removed = 0;
    for (const [val, score] of zset.entries()) {
      if (score >= minNum && score <= maxNum) {
        zset.delete(val);
        removed++;
      }
    }
    return removed;
  },

  async zCard(key) {
    const zset = this.store.get(key);
    return zset instanceof Map ? zset.size : 0;
  },

  async ping() {
    return "PONG";
  },

  async quit() {
    for (const t of this.timers.values()) clearTimeout(t);
    this.timers.clear();
    return "OK";
  },

  on() {},
};

module.exports = memoryStore;
