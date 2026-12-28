const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Wilayah = sequelize.define(
  'Wilayah',
  {
    nama: { type: DataTypes.STRING(100), allowNull: false, unique: true },
    provinsi: { type: DataTypes.STRING(100), allowNull: false },
    deskripsi: { type: DataTypes.TEXT, allowNull: true },
  },
  { tableName: 'wilayah', underscored: true }
);

module.exports = Wilayah;
