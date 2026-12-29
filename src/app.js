const express = require('express');
const cors = require('cors');
const swaggerSpec = require('./config/swagger');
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
    docs: '/api-docs',
  });
});

// Dokumentasi interaktif OpenAPI / Swagger UI
app.get('/api-docs.json', (req, res) => {
  res.json(swaggerSpec);
});

app.get('/api-docs', (req, res) => {
  res.send(`<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>cagarbudaya_pws — API Docs</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5/swagger-ui.css" />
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
  <script src="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5/swagger-ui-standalone-preset.js"></script>
  <script>
    window.onload = () => {
      SwaggerUIBundle({
        url: '/api-docs.json',
        dom_id: '#swagger-ui',
        presets: [SwaggerUIBundle.presets.apis, SwaggerUIStandalonePreset],
        layout: 'StandaloneLayout',
        persistAuthorization: true,
      });
    };
  </script>
</body>
</html>`);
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
