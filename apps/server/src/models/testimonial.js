module.exports = (con, DataTypes) => {
  const Testimonial = con.define(
    "testimonials",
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
      name: {
        type: DataTypes.STRING(120),
        allowNull: false,
      },
      caseLabel: {
        type: DataTypes.STRING(160),
        allowNull: false,
      },
      quote: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      rating: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 5,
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
      tableName: "testimonials",
      timestamps: true,
      indexes: [
        { fields: ["active", "sort"] },
      ],
    },
  );
  return Testimonial;
};
