const express = require('express');
const router = express.Router();
const verifyToken = require('../middlewares/authJwt');
const {
  createChat,
  listChats,
  getChatById,
  updateChat,
  deleteChat,
} = require('../controllers/chatController');

router.use(verifyToken);

router.post('/', createChat);
router.get('/', listChats);
router.get('/:id', getChatById);
router.put('/:id', updateChat);
router.delete('/:id', deleteChat);

module.exports = router;
