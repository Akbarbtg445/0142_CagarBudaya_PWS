const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const apiKeyRoutes = require('./routes/apiKeyRoutes');
const wilayahRoutes = require('./routes/wilayahRoutes');
const kategoriRoutes = require('./routes/kategoriRoutes');
const situsRoutes = require('./routes/situsRoutes');
const ulasanRoutes = require('./routes/ulasanRoutes');
const chatRoutes = require('./routes/chatRoutes');
const publicRoutes = require('./routes/publicRoutes');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    message: 'cagarbudaya_pws API berjalan',
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/api-keys', apiKeyRoutes);
app.use('/api/wilayah', wilayahRoutes);
app.use('/api/kategori', kategoriRoutes);
app.use('/api/situs', situsRoutes);
app.use('/api/ulasan', ulasanRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/v1', publicRoutes);

app.use((req, res) => {
  res.status(404).json({ message: 'Endpoint tidak ditemukan' });
});

app.use((err, req, res, next) => {
  console.error(err);

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Format JSON pada request body tidak valid' });
  }
  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({ message: 'Data duplikat sudah terdaftar' });
  }
  if (err.name === 'SequelizeForeignKeyConstraintError') {
    return res.status(409).json({ message: 'Aksi gagal karena data masih berelasi' });
  }
  if (err.name === 'SequelizeValidationError') {
    return res.status(400).json({
      message: err.errors.map((e) => e.message).join(', '),
    });
  }

  return res.status(err.status || 500).json({
    message: err.message || 'Terjadi kesalahan pada server',
  });
});

module.exports = app;
