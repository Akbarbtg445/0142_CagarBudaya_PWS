const express = require('express');
const router = express.Router();
const verifyToken = require('../middlewares/authJwt');
const {
  listUlasan,
  getUlasanById,
  createUlasan,
  updateUlasan,
  deleteUlasan,
} = require('../controllers/ulasanController');

router.use(verifyToken);

router.get('/', listUlasan);
router.get('/:id', getUlasanById);
router.post('/', createUlasan);
router.put('/:id', updateUlasan);
router.delete('/:id', deleteUlasan);

module.exports = router;
