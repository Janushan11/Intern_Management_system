const DiarySubmission = require('../models/DiarySubmission');
const User = require('../models/User');
const { logActivity } = require('../utils/logActivity');

// @desc    Submit a daily diary entry
// @route   POST /api/diary/submit
// @access  Private (Intern)
const submitDiaryEntry = async (req, res) => {
    try {
        const { category, description, otherDescription, hoursWorked, submittedDate, files } = req.body;

        if (!category || !description || !submittedDate) {
            return res.status(400).json({ message: 'Category, description, and date are required' });
        }

        // Find intern's supervisor
        const intern = await User.findById(req.user.id);
        if (!intern.supervisorId || intern.connectionStatus !== 'accepted') {
            return res.status(400).json({ message: 'You must be connected to a supervisor to submit a diary entry' });
        }

        const supervisor = await User.findOne({ _id: intern.supervisorId, role: 'supervisor' });
        if (!supervisor) {
            return res.status(400).json({ message: 'Supervisor not found' });
        }

        const newEntry = await DiarySubmission.create({
            internId: req.user.id,
            supervisorId: supervisor._id,
            category,
            description,
            otherDescription,
            hoursWorked: hoursWorked || 8,
            submittedDate: new Date(submittedDate),
            files: files || []
        });

        await logActivity(req, {
            user: req.user,
            action: 'SUBMIT_DIARY',
            module: 'diary',
            description: `${req.user.name} submitted a diary entry for ${submittedDate}.`,
            targetType: 'diary',
            targetId: newEntry._id,
            status: 'success'
        });

        res.status(201).json({ message: 'Diary entry submitted successfully', data: newEntry });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ message: 'You have already submitted a diary entry for this date' });
        }
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get today's submission status for an intern
// @route   GET /api/diary/today-status
// @access  Private (Intern)
const getTodayStatus = async (req, res) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const submission = await DiarySubmission.findOne({
            internId: req.user.id,
            submittedDate: {
                $gte: today,
                $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000)
            }
        });

        res.json({
            submitted: !!submission,
            status: submission ? submission.status : null,
            submission: submission || null
        });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get all submissions for the logged-in intern
// @route   GET /api/diary/my-submissions
// @access  Private (Intern)
const getMySubmissions = async (req, res) => {
    try {
        const submissions = await DiarySubmission.find({ internId: req.user.id })
            .sort({ submittedDate: -1 });
        res.json(submissions);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get pending submissions for a supervisor
// @route   GET /api/diary/pending
// @access  Private (Supervisor)
const getPendingSubmissions = async (req, res) => {
    try {
        const submissions = await DiarySubmission.find({ 
            supervisorId: req.user.id,
            status: 'pending'
        }).populate('internId', 'name email university');
        res.json(submissions);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Respond to a diary entry (Approve/Reject)
// @route   PUT /api/diary/respond/:id
// @access  Private (Supervisor)
const respondToDiaryEntry = async (req, res) => {
    try {
        const { status, feedback } = req.body;
        if (!['approved', 'rejected'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status' });
        }

        const submission = await DiarySubmission.findById(req.params.id);
        if (!submission) {
            return res.status(404).json({ message: 'Submission not found' });
        }

        if (submission.supervisorId.toString() !== req.user.id.toString()) {
            return res.status(403).json({ message: 'You are not authorized to respond to this submission' });
        }

        submission.status = status;
        submission.supervisorFeedback = feedback || '';
        await submission.save();

        await logActivity(req, {
            user: req.user,
            action: status === 'approved' ? 'APPROVE_DIARY' : 'REJECT_DIARY',
            module: 'diary',
            description: `${req.user.name} ${status} a diary entry.`,
            targetType: 'diary',
            targetId: submission._id,
            status: 'success'
        });

        res.json({ message: `Diary entry ${status} successfully`, data: submission });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

module.exports = {
    submitDiaryEntry,
    getTodayStatus,
    getMySubmissions,
    getPendingSubmissions,
    respondToDiaryEntry
};
