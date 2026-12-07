const { piiField } = require("../lib/piiField");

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
      // Patient data is encrypted at rest (AES-256-GCM); see lib/piiField.js.
      name: piiField(DataTypes, "name", { allowNull: false }),
      phone: piiField(DataTypes, "phone", { allowNull: false }),
      email: piiField(DataTypes, "email"),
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
      notes: piiField(DataTypes, "notes"),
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
