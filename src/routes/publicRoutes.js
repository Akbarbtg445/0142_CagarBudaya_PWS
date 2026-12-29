const express = require('express');
const router = express.Router();
const apiKeyAuth = require('../middlewares/apiKeyAuth');
const { listWilayah, getWilayahById } = require('../controllers/wilayahController');
const { listKategori, getKategoriById } = require('../controllers/kategoriController');
const { listSitus, getSitusById } = require('../controllers/situsController');

router.use(apiKeyAuth);

router.get('/ping', (req, res) => {
  res.json({
    message: 'API Key valid',
    owner: req.user.username,
    key_prefix: req.apiKey.key_prefix,
  });
});

router.get('/wilayah', listWilayah);
router.get('/wilayah/:id', getWilayahById);
router.get('/kategori', listKategori);
router.get('/kategori/:id', getKategoriById);
router.get('/situs', listSitus);
router.get('/situs/:id', getSitusById);

module.exports = router;
