const sequelize = require('../config/db');
const User = require('./User');
const ApiKey = require('./ApiKey');
const Wilayah = require('./Wilayah');
const Kategori = require('./Kategori');
const Situs = require('./Situs');
const Ulasan = require('./Ulasan');
const ChatLog = require('./ChatLog');

// User <-> ApiKey (1:N)
User.hasMany(ApiKey, { foreignKey: 'user_id', as: 'apiKeys', onDelete: 'CASCADE' });
ApiKey.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// User <-> ChatLog (1:N)
User.hasMany(ChatLog, { foreignKey: 'user_id', as: 'chatLogs', onDelete: 'CASCADE' });
ChatLog.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// User <-> Ulasan (1:N)
User.hasMany(Ulasan, { foreignKey: 'user_id', as: 'ulasan', onDelete: 'CASCADE' });
Ulasan.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

// Wilayah <-> Situs (1:N)
Wilayah.hasMany(Situs, { foreignKey: 'wilayah_id', as: 'situs', onDelete: 'RESTRICT' });
Situs.belongsTo(Wilayah, { foreignKey: 'wilayah_id', as: 'wilayah' });

// Situs <-> Ulasan (1:N)
Situs.hasMany(Ulasan, { foreignKey: 'situs_id', as: 'ulasan', onDelete: 'CASCADE' });
Ulasan.belongsTo(Situs, { foreignKey: 'situs_id', as: 'situs' });

// Situs <-> Kategori (M:N)
Situs.belongsToMany(Kategori, {
  through: 'situs_kategori',
  foreignKey: 'situs_id',
  otherKey: 'kategori_id',
  as: 'kategori',
  timestamps: false,
});
Kategori.belongsToMany(Situs, {
  through: 'situs_kategori',
  foreignKey: 'kategori_id',
  otherKey: 'situs_id',
  as: 'situs',
  timestamps: false,
});

module.exports = { sequelize, User, ApiKey, Wilayah, Kategori, Situs, Ulasan, ChatLog };
