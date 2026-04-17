const express = require('express');
const router = express.Router();
const { signup, login, me } = require('../../controllers/userController');
const { authenticate } = require('../../middleware/auth');

// POST /api/users/signup
router.post('/signup', signup);

// POST /api/users/login
router.post('/login', login);

// GET /api/users/me
router.get('/me', authenticate, me);

module.exports = router;
