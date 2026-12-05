module.exports = (con, DataTypes) => {
  const Consultation = con.define(
    "consultations",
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
      title: {
        type: DataTypes.STRING(220),
        allowNull: false,
      },
      patientName: {
        type: DataTypes.STRING(120),
        allowNull: false,
      },
      diagnosis: {
        type: DataTypes.STRING(140),
        allowNull: false,
      },
      duration: {
        type: DataTypes.STRING(40),
        allowNull: false,
        defaultValue: "04:00",
      },
      youtubeUrl: {
        type: DataTypes.STRING(512),
        allowNull: false,
      },
      youtubeId: {
        type: DataTypes.STRING(64),
        allowNull: false,
      },
      heightClass: {
        type: DataTypes.STRING(80),
        allowNull: false,
        defaultValue: "h-[360px] sm:h-[420px]",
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
      tableName: "consultations",
      timestamps: true,
      indexes: [
        { fields: ["active", "sort"] },
      ],
    },
  );
  return Consultation;
};
