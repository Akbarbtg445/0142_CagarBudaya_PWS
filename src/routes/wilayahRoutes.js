const express = require('express');
const router = express.Router();
const verifyToken = require('../middlewares/authJwt');
const requireRole = require('../middlewares/roleGuard');
const {
  listWilayah,
  getWilayahById,
  createWilayah,
  updateWilayah,
  deleteWilayah,
} = require('../controllers/wilayahController');

router.use(verifyToken);

router.get('/', listWilayah);
router.get('/:id', getWilayahById);
router.post('/', requireRole('admin'), createWilayah);
router.put('/:id', requireRole('admin'), updateWilayah);
router.delete('/:id', requireRole('admin'), deleteWilayah);

module.exports = router;
