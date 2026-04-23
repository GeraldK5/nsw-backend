const express = require('express');
const router = express.Router();
const { signup, login, me, createUser, getUsers, deleteUser } = require('../../controllers/userController');
const { authenticate, authorizeRoles } = require('../../middleware/auth');

// POST /api/users/signup
router.post('/signup', authorizeRoles('admin'), signup);

// POST /api/users/login
router.post('/login', authorizeRoles('admin'), login);

// GET /api/users/me
router.get('/me', me);

// GET /api/users  — admin only
router.get('/', authenticate, authorizeRoles('admin'), getUsers);

// POST /api/users/add  — admin only
router.post('/add', authenticate, authorizeRoles('admin'), createUser);

// DELETE /api/users/:id  — admin only
router.delete('/:id', authenticate, authorizeRoles('admin'), deleteUser);

module.exports = router;
