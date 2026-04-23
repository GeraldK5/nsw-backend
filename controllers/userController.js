const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const prisma = require('../config/db');

// ── Sign Up ────────────────────────────────────────────────────────────────────
exports.signup = async (req, res) => {
    const { name, email, phone, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ error: 'name, email and password are required' });
    }

    try {
        const existing = await prisma.user.findUnique({ where: { email } });
        if (existing) {
            return res.status(409).json({ error: 'Email is already registered' });
        }

        const hashed = await bcrypt.hash(password, 10);

        const user = await prisma.user.create({
            data: { name, email, phone: phone || null, password: hashed },
            select: { id: true, name: true, email: true, phone: true, role: true, createdAt: true },
        });

        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '3d' }
        );

        // Persist token in DB
        await prisma.user.update({ where: { id: user.id }, data: { token } });

        res.status(201).json({ status: true, message: 'Account created successfully', token, user });
    } catch (err) {
        res.status(500).json({ status: false, error: err.message });
    }
};

// ── Login ──────────────────────────────────────────────────────────────────────
exports.login = async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: 'email and password are required' });
    }

    try {
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        const match = await bcrypt.compare(password, user.password);
        if (!match) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '3d' }
        );

        // Persist token in DB
        await prisma.user.update({ where: { id: user.id }, data: { token } });

        const { password: _, ...safeUser } = user;

        res.json({
            status: true,
            message: 'Login successful',
            token,
            user: safeUser
        });
    } catch (err) {
        res.status(500).json({ status: false, error: err.message });
    }
};

// ── Get All Users (admin) ──────────────────────────────────────────────────────
exports.getUsers = async (req, res) => {
    try {
        const users = await prisma.user.findMany({
            select: { id: true, name: true, email: true, phone: true, role: true, createdAt: true },
            orderBy: { createdAt: 'desc' },
        });

        res.json({ status: true, data: users });
    } catch (err) {
        res.status(500).json({ status: false, error: err.message });
    }
};

// ── Create User (admin) ────────────────────────────────────────────────────────
exports.createUser = async (req, res) => {
    const { name, email, phone, password, role } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ status: false, error: 'name, email and password are required' });
    }

    try {
        const existing = await prisma.user.findUnique({ where: { email } });
        if (existing) {
            return res.status(409).json({ status: false, error: 'Email is already registered' });
        }

        const hashed = await bcrypt.hash(password, 10);

        const user = await prisma.user.create({
            data: {
                name,
                email,
                phone: phone || null,
                password: hashed,
                role: role || 'viewer',
            },
            select: { id: true, name: true, email: true, phone: true, role: true, createdAt: true },
        });

        res.status(201).json({ status: true, message: 'User created successfully', data: user });
    } catch (err) {
        res.status(500).json({ status: false, error: err.message });
    }
};

// ── Me (token → user) ──────────────────────────────────────────────────────────
exports.me = async (req, res) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.startsWith('Bearer ')
        ? authHeader.slice(7)
        : null;

    if (!token) {
        return res.status(401).json({ status: false, error: 'No token provided' });
    }

    try {
        const user = await prisma.user.findUnique({
            where: { token },
            select: { id: true, name: true, email: true, phone: true, role: true, createdAt: true },
        });

        if (!user) {
            return res.status(401).json({ status: false, error: 'Invalid or expired token' });
        }

        res.json({ status: true, data: user });
    } catch (err) {
        res.status(500).json({ status: false, error: err.message });
    }
};

// ── Delete User (admin) ────────────────────────────────────────────────────────
exports.deleteUser = async (req, res) => {
    const id = parseInt(req.params.id, 10);

    if (isNaN(id)) {
        return res.status(400).json({ status: false, error: 'Invalid user id' });
    }

    try {
        await prisma.user.delete({ where: { id } });
        res.json({ status: true, message: 'User deleted successfully' });
    } catch (err) {
        if (err.code === 'P2025') {
            return res.status(404).json({ status: false, error: 'User not found' });
        }
        res.status(500).json({ status: false, error: err.message });
    }
};
