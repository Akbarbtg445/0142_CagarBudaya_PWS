const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Kategori = sequelize.define(
  'Kategori',
  {
    nama: { type: DataTypes.STRING(50), allowNull: false, unique: true },
    deskripsi: { type: DataTypes.TEXT, allowNull: true },
  },
  { tableName: 'kategori', underscored: true }
);

module.exports = Kategori;
