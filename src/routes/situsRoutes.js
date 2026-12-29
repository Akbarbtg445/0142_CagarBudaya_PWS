const express = require('express');
const router = express.Router();
const verifyToken = require('../middlewares/authJwt');
const requireRole = require('../middlewares/roleGuard');
const {
  listSitus,
  getSitusById,
  createSitus,
  updateSitus,
  deleteSitus,
} = require('../controllers/situsController');

router.use(verifyToken);

router.get('/', listSitus);
router.get('/:id', getSitusById);
router.post('/', requireRole('admin'), createSitus);
router.put('/:id', requireRole('admin'), updateSitus);
router.delete('/:id', requireRole('admin'), deleteSitus);

module.exports = router;
