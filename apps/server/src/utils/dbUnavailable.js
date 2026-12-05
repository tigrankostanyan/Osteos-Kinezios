"use strict";

const DB_UNAVAILABLE_NAMES = new Set([
  "SequelizeConnectionError",
  "SequelizeConnectionRefusedError",
  "SequelizeHostNotFoundError",
  "SequelizeHostNotReachableError",
  "SequelizeInvalidConnectionError",
  "SequelizeConnectionTimedOutError",
  "SequelizeAccessDeniedError",
  "SequelizeConnectionAcquireTimeoutError",
]);

const DB_UNAVAILABLE_CODES = new Set([
  "ECONNREFUSED",
  "ETIMEDOUT",
  "ENOTFOUND",
  "EHOSTUNREACH",
  "EPERM",
  "PROTOCOL_CONNECTION_LOST",
]);

function isDbUnavailableError(err) {
  if (!err) return false;
  if (DB_UNAVAILABLE_NAMES.has(err.name)) return true;
  if (DB_UNAVAILABLE_CODES.has(err.code)) return true;
  if (err.parent && DB_UNAVAILABLE_CODES.has(err.parent.code)) return true;
  if (err.original && DB_UNAVAILABLE_CODES.has(err.original.code)) return true;
  return false;
}

module.exports = { isDbUnavailableError };
