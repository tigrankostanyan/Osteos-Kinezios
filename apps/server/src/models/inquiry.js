module.exports = (con, DataTypes) => {
  const Inquiry = con.define(
    "inquiries",
    {
      id: {
        type: DataTypes.STRING(64),
        primaryKey: true,
        allowNull: false,
      },
      phone: {
        type: DataTypes.STRING(32),
        allowNull: false,
        defaultValue: "",
      },
      question: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      answered: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
    },
    {
      tableName: "inquiries",
      timestamps: true,
      indexes: [
        { fields: ["createdAt"] },
        { fields: ["answered"] },
      ],
    },
  );
  return Inquiry;
};
