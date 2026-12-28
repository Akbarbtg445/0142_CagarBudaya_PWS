const express = require('express');
const router = express.Router();
const verifyToken = require('../middlewares/authJwt');
const {
  createApiKey,
  listApiKeys,
  getApiKeyById,
  updateApiKey,
  deleteApiKey,
} = require('../controllers/apiKeyController');

router.use(verifyToken);

router.post('/', createApiKey);
router.get('/', listApiKeys);
router.get('/:id', getApiKeyById);
router.put('/:id', updateApiKey);
router.delete('/:id', deleteApiKey);

module.exports = router;
