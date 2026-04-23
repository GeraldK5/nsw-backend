const jwt = require('jsonwebtoken');
const prisma = require('../config/db');

const authenticate = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.startsWith('Bearer ')
        ? authHeader.slice(7)
        : null;

    if (!token) {
        return res.status(401).json({ success: false, error: 'Access denied. No token provided.' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded; // { id, email, role }
        req.token = token;  // keep raw token for role checks
        next();
    } catch (err) {
        return res.status(401).json({ success: false, error: 'Invalid or expired token.' });
    }
};

// Looks up the user by token in the DB and checks their role is allowed
const authorizeRoles = (...roles) => async (req, res, next) => {
    try {
        const user = await prisma.user.findUnique({
            where: { token: req.token },
            select: { role: true },
        });

        if (!user || !roles.includes(user.role)) {
            return res.status(403).json({ success: false, error: 'Forbidden. Insufficient permissions.' });
        }

        next();
    } catch (err) {
        res.status(500).json({ success: false, error: err.message });
    }
};

module.exports = { authenticate, authorizeRoles };
