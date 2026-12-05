module.exports = (sequelize, DataTypes) => {
  const SiteSetting = sequelize.define(
    "SiteSetting",
    {
      logo_url: { type: DataTypes.STRING, allowNull: true },
      settingsJson: { type: DataTypes.TEXT("long"), allowNull: true },
      chatApiKeyEnc: { type: DataTypes.TEXT, allowNull: true },
      notificationSettings: { type: DataTypes.TEXT, allowNull: true },
    },
    {
      tableName: "site_settings",
      timestamps: true,
    },
  );

  return SiteSetting;
};
