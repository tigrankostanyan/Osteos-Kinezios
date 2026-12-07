"use strict";
// Sequelize attribute helper: AES-256-GCM encryption at rest, transparent in code.
// Legacy plaintext rows still read fine and are encrypted on their next write
// (or by the migration). A row that cannot be decrypted yields "" instead of
// breaking whole list endpoints.
const { encryptPii, decryptPii } = require("./piiCrypto");

function piiField(DataTypes, attr, { allowNull = true, defaultValue } = {}) {
  const def = {
    type: DataTypes.TEXT,
    allowNull,
    get() {
      const raw = this.getDataValue(attr);
      if (raw === null || raw === undefined || raw === "") return raw;
      try {
        return decryptPii(raw);
      } catch (err) {
        console.error(`[PII] cannot decrypt ${attr}:`, err.message);
        return "";
      }
    },
    set(val) {
      if (val === null || val === undefined || val === "") {
        this.setDataValue(attr, val);
        return;
      }
      this.setDataValue(attr, encryptPii(String(val)));
    },
  };
  if (defaultValue !== undefined) def.defaultValue = defaultValue;
  return def;
}

module.exports = { piiField };
