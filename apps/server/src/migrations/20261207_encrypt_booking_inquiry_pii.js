"use strict";
// Widens patient-data columns to TEXT and encrypts existing plaintext rows
// (AES-256-GCM, enc:v1:). Requires PII_ENCRYPTION_KEY. Run: node src/migrations/runner.js up
const { encryptPii, decryptPii, isEncrypted, isPiiEncryptionEnabled } = require("../lib/piiCrypto");

const TARGETS = [
  { table: "bookings", pk: "id", cols: { name: "NOT NULL", phone: "NOT NULL", email: "NULL", notes: "NULL" } },
  { table: "inquiries", pk: "id", cols: { phone: "NOT NULL", question: "NOT NULL" } },
];

async function transform(con, fn) {
  for (const { table, pk, cols } of TARGETS) {
    const names = Object.keys(cols);
    const [rows] = await con.query(
      `SELECT \`${pk}\`, ${names.map((c) => `\`${c}\``).join(", ")} FROM \`${table}\``,
    );
    for (const row of rows) {
      const sets = [];
      const replacements = [];
      for (const c of names) {
        const v = row[c];
        if (v === null || v === undefined || v === "") continue;
        const next = fn(String(v));
        if (next !== v) {
          sets.push(`\`${c}\` = ?`);
          replacements.push(next);
        }
      }
      if (sets.length) {
        replacements.push(row[pk]);
        await con.query(
          `UPDATE \`${table}\` SET ${sets.join(", ")} WHERE \`${pk}\` = ?`,
          { replacements },
        );
      }
    }
  }
}

module.exports = {
  async up(con) {
    if (!isPiiEncryptionEnabled()) {
      throw new Error("PII_ENCRYPTION_KEY is missing/invalid; refusing to migrate");
    }
    for (const { table, cols } of TARGETS) {
      for (const [c, nullability] of Object.entries(cols)) {
        await con.query(`ALTER TABLE \`${table}\` MODIFY \`${c}\` TEXT ${nullability}`);
      }
    }
    await transform(con, (v) => (isEncrypted(v) ? v : encryptPii(v)));
  },
  async down(con) {
    await transform(con, (v) => (isEncrypted(v) ? decryptPii(v) : v));
  },
};
