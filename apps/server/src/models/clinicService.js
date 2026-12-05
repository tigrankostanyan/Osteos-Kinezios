module.exports = (con, DataTypes) => {
  const ClinicService = con.define(
    "clinic_services",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      slug: {
        type: DataTypes.STRING(80),
        allowNull: false,
        unique: true,
      },
      iconName: {
        type: DataTypes.STRING(60),
        allowNull: false,
        defaultValue: "Activity",
      },
      title: {
        type: DataTypes.STRING(180),
        allowNull: false,
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      badge: {
        type: DataTypes.STRING(100),
        allowNull: true,
      },
      price: {
        type: DataTypes.STRING(60),
        allowNull: false,
        defaultValue: "15,000 ֏",
      },
      duration: {
        type: DataTypes.STRING(60),
        allowNull: false,
        defaultValue: "1ժ 00ր",
      },
      patientsCount: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      specialistName: {
        type: DataTypes.STRING(120),
        allowNull: false,
        defaultValue: "",
      },
      status: {
        type: DataTypes.ENUM("ongoing", "completed", "upcoming"),
        allowNull: false,
        defaultValue: "ongoing",
      },
      active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      sort: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
    },
    {
      tableName: "clinic_services",
      timestamps: true,
      indexes: [
        { fields: ["active", "sort"] },
      ],
    },
  );
  return ClinicService;
};
