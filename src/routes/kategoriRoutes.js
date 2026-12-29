const express = require('express');
const router = express.Router();
const verifyToken = require('../middlewares/authJwt');
const requireRole = require('../middlewares/roleGuard');
const {
  listKategori,
  getKategoriById,
  createKategori,
  updateKategori,
  deleteKategori,
} = require('../controllers/kategoriController');

router.use(verifyToken);

router.get('/', listKategori);
router.get('/:id', getKategoriById);
router.post('/', requireRole('admin'), createKategori);
router.put('/:id', requireRole('admin'), updateKategori);
router.delete('/:id', requireRole('admin'), deleteKategori);

module.exports = router;
