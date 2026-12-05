const DB = require("../models");
const { File } = DB.models;
const catchAsync = require("../utils/catchAsync");
const AppError = require("../utils/appError");
const cache = require("../utils/cache");
const {
  SERVICES_ALL_KEY,
  CONSULTATIONS_ALL_KEY,
  TESTIMONIALS_ALL_KEY,
  SITE_SETTINGS_KEY,
} = require("../constants/cache");

const TABLE_CACHE_KEYS = {
  clinic_services: [SERVICES_ALL_KEY],
  consultations: [CONSULTATIONS_ALL_KEY],
  testimonials: [TESTIMONIALS_ALL_KEY],
  site_settings: [SITE_SETTINGS_KEY],
};

module.exports = {
  deleteImage: catchAsync(async (req, res, next) => {
    const file = await File.findOne({ where: { id: req.params.id } });
    if (!file) return next(new AppError("Image not found.", 404));
    const keys = TABLE_CACHE_KEYS[file.table_name] || [];
    await file.destroy();
    if (keys.length > 0) {
      await Promise.all(keys.map((k) => cache.del(k)));
    }
    res.status(200).json({
      status: "success",
      message: "Image and associated files deleted successfully!",
    });
  }),
};
