const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const User = require('../models/User');
const { protect } = require('../middleware/authMiddleware');

// Multer storage for CV uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/cvs/'),
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, req.user._id + '-' + uniqueSuffix + path.extname(file.originalname));
    },
});
const upload = multer({
    storage,
    fileFilter: (req, file, cb) => {
        const allowed = ['.pdf', '.doc', '.docx'];
        const ext = path.extname(file.originalname).toLowerCase();
        if (allowed.includes(ext)) cb(null, true);
        else cb(new Error('Only PDF, DOC, and DOCX files are allowed'));
    },
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

// Multer storage for profile photos
const photoStorage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/photos/'),
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, 'photo-' + req.user._id + '-' + uniqueSuffix + path.extname(file.originalname));
    },
});
const uploadPhoto = multer({
    storage: photoStorage,
    fileFilter: (req, file, cb) => {
        const allowed = ['.jpg', '.jpeg', '.png'];
        const ext = path.extname(file.originalname).toLowerCase();
        if (allowed.includes(ext)) cb(null, true);
        else cb(new Error('Only JPG, JPEG, and PNG files are allowed'));
    },
    limits: { fileSize: 2 * 1024 * 1024 }, // 2MB
});

// @route   GET /api/profile/me
// @desc    Get logged-in user's profile
// @access  Private
router.get('/me', protect, async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('-password');
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   PUT /api/profile/me
// @desc    Update profile (name, bio, skills, social links, university, phone, studentId)
// @access  Private
router.put('/me', protect, async (req, res) => {
    try {
        const { name, bio, skills, socialLinks, university, phone, studentId } = req.body;
        const user = await User.findById(req.user._id);

        if (name !== undefined) user.name = name;
        if (bio !== undefined) user.bio = bio;
        if (skills !== undefined) user.skills = skills;
        if (socialLinks !== undefined) user.socialLinks = { ...user.socialLinks, ...socialLinks };
        if (university !== undefined) user.university = university;
        if (phone !== undefined) user.phone = phone;
        if (studentId !== undefined) user.studentId = studentId;

        const updated = await user.save();
        const userObj = updated.toObject();
        delete userObj.password;
        res.json(userObj);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   POST /api/profile/upload-cv
// @desc    Upload CV file
// @access  Private
router.post('/upload-cv', protect, upload.single('cv'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }
        const user = await User.findById(req.user._id);
        user.cvPath = req.file.path.replace(/\\/g, '/'); // Normalize path
        await user.save();
        res.json({ message: 'CV uploaded successfully', cvPath: user.cvPath });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   POST /api/profile/upload-photo
// @desc    Upload profile photo
// @access  Private
router.post('/upload-photo', protect, uploadPhoto.single('photo'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }
        const user = await User.findById(req.user._id);
        user.profilePicture = req.file.path.replace(/\\/g, '/'); // Normalize path
        await user.save();
        res.json({ message: 'Photo uploaded successfully', profilePicture: user.profilePicture });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
