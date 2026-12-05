module.exports = (con, DataTypes) => {
  const Booking = con.define(
    "bookings",
    {
      id: {
        type: DataTypes.STRING(64),
        primaryKey: true,
        allowNull: false,
      },
      patientCode: {
        type: DataTypes.STRING(40),
        allowNull: false,
      },
      serviceCode: {
        type: DataTypes.STRING(40),
        allowNull: false,
      },
      name: {
        type: DataTypes.STRING(120),
        allowNull: false,
      },
      phone: {
        type: DataTypes.STRING(32),
        allowNull: false,
      },
      email: {
        type: DataTypes.STRING(160),
        allowNull: true,
      },
      serviceId: {
        type: DataTypes.STRING(80),
        allowNull: false,
      },
      serviceTitle: {
        type: DataTypes.STRING(180),
        allowNull: false,
      },
      visitType: {
        type: DataTypes.ENUM("clinic", "online"),
        allowNull: false,
        defaultValue: "clinic",
      },
      date: {
        type: DataTypes.STRING(40),
        allowNull: false,
      },
      time: {
        type: DataTypes.STRING(40),
        allowNull: false,
      },
      notes: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      progress: {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: "01/10",
      },
      status: {
        type: DataTypes.ENUM("pending", "confirmed", "completed", "cancelled"),
        allowNull: false,
        defaultValue: "pending",
      },
    },
    {
      tableName: "bookings",
      timestamps: true,
      indexes: [
        { fields: ["createdAt"] },
        { fields: ["status"] },
      ],
    },
  );
  return Booking;
};
