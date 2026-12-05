"use strict";

// Maps (table_name, name_used) to its physical folder under public/images/.
// Each site section keeps its own dedicated directory instead of sharing site_settings/.
const SLOT_FOLDER_MAP = {
  site_settings: {
    logo_img: "site_settings",
    hero_doctor_img: "hero",
    hero_clinic_img: "hero",
    diagnostic_img: "diagnostic",
    specialist_img: "about",
    about_clinic_img: "about",
    about_consult_img: "about",
  },
};

function sanitizeSegment(value) {
  return String(value || "").replace(/[^a-zA-Z0-9_-]/g, "");
}

function resolveImageFolder(tableName, nameUsed) {
  const safeTable = sanitizeSegment(tableName);
  if (!safeTable) return "";
  const tableMap = SLOT_FOLDER_MAP[safeTable];
  if (tableMap && nameUsed && tableMap[nameUsed]) {
    return tableMap[nameUsed];
  }
  return safeTable;
}

module.exports = {
  SLOT_FOLDER_MAP,
  resolveImageFolder,
};
