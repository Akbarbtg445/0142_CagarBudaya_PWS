const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Situs = sequelize.define(
  'Situs',
  {
    wilayah_id: { type: DataTypes.INTEGER, allowNull: false },
    nama: { type: DataTypes.STRING(150), allowNull: false },
    era_kerajaan: { type: DataTypes.STRING(100), allowNull: true },
    abad: { type: DataTypes.STRING(40), allowNull: true },
    deskripsi: { type: DataTypes.TEXT, allowNull: true },
    alamat: { type: DataTypes.STRING(255), allowNull: true },
    latitude: { type: DataTypes.DOUBLE, allowNull: true },
    longitude: { type: DataTypes.DOUBLE, allowNull: true },
    status_pelestarian: {
      type: DataTypes.ENUM('terawat', 'pemugaran', 'terancam', 'belum_terdata'),
      allowNull: false,
      defaultValue: 'terawat',
    },
    foto_url: { type: DataTypes.STRING, allowNull: true },
  },
  { tableName: 'situs', underscored: true }
);

module.exports = Situs;
