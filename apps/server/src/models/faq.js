module.exports = (con, DataTypes) => {
  const Faq = con.define(
    "faqs",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
      },
      slug: {
        type: DataTypes.STRING(80),
        allowNull: true,
        unique: true,
      },
      question: { type: DataTypes.TEXT, allowNull: false },
      answer: { type: DataTypes.TEXT, allowNull: false },
      category: {
        type: DataTypes.STRING(100),
        allowNull: false,
        defaultValue: "Ընդհանուր",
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
      tableName: "faqs",
      timestamps: true,
      indexes: [{ fields: ["active", "sort"] }],
    },
  );
  return Faq;
};
