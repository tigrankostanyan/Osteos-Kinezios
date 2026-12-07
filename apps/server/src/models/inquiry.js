const { piiField } = require("../lib/piiField");

module.exports = (con, DataTypes) => {
  const Inquiry = con.define(
    "inquiries",
    {
      id: {
        type: DataTypes.STRING(64),
        primaryKey: true,
        allowNull: false,
      },
      phone: piiField(DataTypes, "phone", { allowNull: false, defaultValue: "" }),
      question: piiField(DataTypes, "question", { allowNull: false }),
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
