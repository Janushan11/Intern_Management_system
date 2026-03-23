const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AdminQrSession = require('../models/AdminQrSession');

const buildAuthResponse = (user) => {
    const token = jwt.sign(
        {
            id: user._id,
            role: user.role,
            email: user.email,
        },
        process.env.JWT_SECRET,
        { expiresIn: '7d' },
    );

    return {
        message: 'Login successful',
        token,
        _id: user._id,
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
    };
};

const markExpiredIfNeeded = async (session) => {
    if (session.status === 'pending' && session.expiresAt <= new Date()) {
        session.status = 'expired';
        await session.save();
    }

    return session;
};

const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required' });
        }

        const user = await User.findOne({ email: email.toLowerCase().trim() });

        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const passwordMatches = await bcrypt.compare(password, user.password);

        if (!passwordMatches) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        return res.status(200).json(buildAuthResponse(user));
    } catch (error) {
        return res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const createAdminQrSession = async (req, res) => {
    try {
        const email = req.body?.email?.toLowerCase().trim();

        if (!email) {
            return res.status(400).json({ message: 'Admin email is required' });
        }

        const user = await User.findOne({ email, role: 'admin' });

        if (!user) {
            return res.status(404).json({ message: 'Admin account not found for QR login' });
        }

        const sessionToken = crypto.randomBytes(24).toString('hex');
        const approveToken = crypto.randomBytes(32).toString('hex');
        const expiresAt = new Date(Date.now() + 5 * 60 * 1000);
        const clientBaseUrl = process.env.CLIENT_URL || 'http://localhost:3000';

        await AdminQrSession.create({
            sessionToken,
            approveToken,
            userId: user._id,
            email: user.email,
            expiresAt,
        });

        return res.status(201).json({
            sessionToken,
            approveToken,
            expiresAt,
            qrUrl: `${clientBaseUrl}/admin-qr-approve/${approveToken}`,
            adminName: user.name,
            email: user.email,
        });
    } catch (error) {
        return res.status(500).json({ message: 'Could not create QR session', error: error.message });
    }
};

const getAdminQrSessionStatus = async (req, res) => {
    try {
        const session = await AdminQrSession.findOne({ sessionToken: req.params.sessionToken }).populate('userId');

        if (!session) {
            return res.status(404).json({ message: 'QR session not found' });
        }

        await markExpiredIfNeeded(session);

        if (session.status === 'expired') {
            return res.status(410).json({ status: 'expired', message: 'QR session expired' });
        }

        if (session.status === 'consumed') {
            return res.status(200).json({ status: 'consumed', message: 'QR session already used' });
        }

        if (session.status === 'approved') {
            const user = session.userId;
            session.status = 'consumed';
            session.consumedAt = new Date();
            await session.save();

            return res.status(200).json({
                status: 'approved',
                auth: buildAuthResponse(user),
            });
        }

        return res.status(200).json({
            status: 'pending',
            expiresAt: session.expiresAt,
        });
    } catch (error) {
        return res.status(500).json({ message: 'Could not fetch QR session status', error: error.message });
    }
};

const getAdminQrApprovalDetails = async (req, res) => {
    try {
        const session = await AdminQrSession.findOne({ approveToken: req.params.approveToken }).populate('userId');

        if (!session) {
            return res.status(404).json({ message: 'QR approval session not found' });
        }

        await markExpiredIfNeeded(session);

        if (session.status === 'expired') {
            return res.status(410).json({ status: 'expired', message: 'This QR approval link has expired' });
        }

        return res.status(200).json({
            status: session.status,
            expiresAt: session.expiresAt,
            admin: {
                name: session.userId.name,
                email: session.userId.email,
            },
        });
    } catch (error) {
        return res.status(500).json({ message: 'Could not load approval details', error: error.message });
    }
};

const approveAdminQrSession = async (req, res) => {
    try {
        const session = await AdminQrSession.findOne({ approveToken: req.params.approveToken }).populate('userId');

        if (!session) {
            return res.status(404).json({ message: 'QR approval session not found' });
        }

        await markExpiredIfNeeded(session);

        if (session.status === 'expired') {
            return res.status(410).json({ status: 'expired', message: 'This QR approval link has expired' });
        }

        if (session.status === 'consumed') {
            return res.status(409).json({ status: 'consumed', message: 'This QR session has already been used' });
        }

        if (session.status !== 'approved') {
            session.status = 'approved';
            session.approvedAt = new Date();
            await session.save();
        }

        return res.status(200).json({
            status: 'approved',
            message: 'Browser login approved. You can return to the desktop browser.',
            admin: {
                name: session.userId.name,
                email: session.userId.email,
            },
        });
    } catch (error) {
        return res.status(500).json({ message: 'Server error', error: error.message });
    }
};

module.exports = {
    loginUser,
    createAdminQrSession,
    getAdminQrSessionStatus,
    getAdminQrApprovalDetails,
    approveAdminQrSession,
};
