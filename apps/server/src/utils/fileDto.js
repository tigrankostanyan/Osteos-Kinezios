"use strict";

const { resolveImageFolder } = require("./imagePaths");

function buildFileUrl(f) {
  if (!f || !f.table_name || !f.name || !f.ext) return null;
  const folder = resolveImageFolder(f.table_name, f.name_used);
  if (!folder) return null;
  const cleanExt = String(f.ext).replace(/^\./, "");
  const sizes = f.sizes && typeof f.sizes === "object" ? f.sizes : null;
  const hasLarge = Boolean(sizes && sizes.large && typeof sizes.large === "object");
  if (hasLarge) {
    return `/images/${folder}/large/${f.name}.${cleanExt}`;
  }
  return `/images/${folder}/${f.name}.${cleanExt}`;
}

function serializeFiles(files) {
  if (!Array.isArray(files)) return [];
  return [...files]
    .sort((a, b) => (Number(a.sort || 0) - Number(b.sort || 0)) || (Number(a.id || 0) - Number(b.id || 0)))
    .map((f) => ({
      id: f.id,
      table_name: f.table_name,
      name: f.name,
      ext: f.ext,
      name_used: f.name_used,
      sort: Number(f.sort || 0),
      url: buildFileUrl(f),
    }));
}

function findFileUrl(files, nameUsed) {
  if (!Array.isArray(files)) return null;
  const matches = nameUsed ? files.filter((f) => f.name_used === nameUsed) : files;
  if (matches.length === 0) return null;
  const latest = matches.reduce((best, item) =>
    Number(item?.id || 0) >= Number(best?.id || 0) ? item : best,
  );
  return latest ? buildFileUrl(latest) : null;
}

module.exports = { buildFileUrl, serializeFiles, findFileUrl };
