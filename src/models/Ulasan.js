const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Ulasan = sequelize.define(
  'Ulasan',
  {
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    situs_id: { type: DataTypes.INTEGER, allowNull: false },
    rating: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: { min: 1, max: 5 },
    },
    komentar: { type: DataTypes.TEXT, allowNull: true },
  },
  { tableName: 'ulasan', underscored: true }
);

module.exports = Ulasan;
