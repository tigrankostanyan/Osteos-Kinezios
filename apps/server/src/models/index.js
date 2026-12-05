const DB = require("../utils/db");
const connect = DB.con;
const Sequelize = DB.Sequelize;

DB.models = {
  User: require("./user")(connect, Sequelize.DataTypes),
  File: require("./file")(connect, Sequelize.DataTypes),
  SiteSetting: require("./siteSetting")(connect, Sequelize.DataTypes),
  ClinicService: require("./clinicService")(connect, Sequelize.DataTypes),
  Consultation: require("./consultation")(connect, Sequelize.DataTypes),
  Testimonial: require("./testimonial")(connect, Sequelize.DataTypes),
  Faq: require("./faq")(connect, Sequelize.DataTypes),
  Booking: require("./booking")(connect, Sequelize.DataTypes),
  Inquiry: require("./inquiry")(connect, Sequelize.DataTypes),
  OAuthSession: require("./oauthSession")(connect, Sequelize.DataTypes),
  LoginAttempt: require("./loginAttempt")(connect, Sequelize.DataTypes),
  SecurityEvent: require("./securityEvent")(connect, Sequelize.DataTypes),
  EmailChangeRequest: require("./emailChangeRequest")(connect, Sequelize.DataTypes),
};

// Polymorphic File associations
DB.models.User.hasMany(DB.models.File, {
  foreignKey: "row_id",
  sourceKey: "id",
  as: "files",
  constraints: false,
  scope: { table_name: "users" },
});
DB.models.File.belongsTo(DB.models.User, {
  foreignKey: "row_id",
  targetKey: "id",
  as: "user",
  constraints: false,
});

DB.models.SiteSetting.hasMany(DB.models.File, {
  foreignKey: "row_id",
  as: "files",
  constraints: false,
  scope: { table_name: "site_settings" },
});
DB.models.File.belongsTo(DB.models.SiteSetting, {
  foreignKey: "row_id",
  as: "siteSetting",
  constraints: false,
});

DB.models.ClinicService.hasMany(DB.models.File, {
  foreignKey: "row_id",
  as: "files",
  constraints: false,
  scope: { table_name: "clinic_services" },
});
DB.models.File.belongsTo(DB.models.ClinicService, {
  foreignKey: "row_id",
  as: "clinicService",
  constraints: false,
});

DB.models.Consultation.hasMany(DB.models.File, {
  foreignKey: "row_id",
  as: "files",
  constraints: false,
  scope: { table_name: "consultations" },
});
DB.models.File.belongsTo(DB.models.Consultation, {
  foreignKey: "row_id",
  as: "consultation",
  constraints: false,
});

DB.models.Testimonial.hasMany(DB.models.File, {
  foreignKey: "row_id",
  as: "files",
  constraints: false,
  scope: { table_name: "testimonials" },
});
DB.models.File.belongsTo(DB.models.Testimonial, {
  foreignKey: "row_id",
  as: "testimonial",
  constraints: false,
});

// Auth sessions
DB.models.User.hasMany(DB.models.OAuthSession, {
  foreignKey: "userId",
  as: "oauthSessions",
  onDelete: "CASCADE",
});
DB.models.OAuthSession.belongsTo(DB.models.User, {
  foreignKey: "userId",
  as: "user",
});
DB.models.User.hasMany(DB.models.EmailChangeRequest, {
  foreignKey: "userId",
  as: "emailChangeRequests",
  onDelete: "CASCADE",
});
DB.models.EmailChangeRequest.belongsTo(DB.models.User, {
  foreignKey: "userId",
  as: "user",
});

module.exports = DB;
