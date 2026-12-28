const express = require('express');
const router = express.Router();
const verifyToken = require('../middlewares/authJwt');
const { register, login, refresh, logout, me } = require('../controllers/authController');

router.post('/register', register);
router.post('/login', login);
router.post('/refresh', refresh);
router.post('/logout', verifyToken, logout);
router.get('/me', verifyToken, me);

module.exports = router;
