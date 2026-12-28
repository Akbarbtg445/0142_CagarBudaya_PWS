const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const ChatLog = sequelize.define(
  'ChatLog',
  {
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    judul: {
      type: DataTypes.STRING(120),
      allowNull: false,
      defaultValue: 'Obrolan Sejarah Baru',
    },
    prompt: { type: DataTypes.TEXT, allowNull: false },
    response: { type: DataTypes.TEXT, allowNull: false },
    model_used: { type: DataTypes.STRING(80), allowNull: true },
  },
  { tableName: 'chat_logs', underscored: true }
);

module.exports = ChatLog;
