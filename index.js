require('dotenv').config();
const app = require('./src/app');
const { sequelize } = require('./src/models');

const PORT = process.env.PORT || 3000;

if (require.main === module) {
  sequelize
    .authenticate()
    .then(() => {
      console.log('Koneksi database Supabase berhasil.');
      return sequelize.sync();
    })
    .then(() => {
      app.listen(PORT, () => console.log(`Server berjalan di http://localhost:${PORT}`));
    })
    .catch((err) => {
      console.error('Gagal koneksi database:', err.message);
      process.exit(1);
    });
}

module.exports = app;
