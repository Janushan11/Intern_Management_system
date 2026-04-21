const DiarySubmission = require('../models/DiarySubmission');
const User = require('../models/User');
const Connection = require('../models/Connection');
const { logActivity } = require('../utils/logActivity');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Auto-create uploads directory
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
  console.log('Created uploads directory:', uploadsDir);
}

// Configure Multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB per file
  },
  fileFilter: function (req, file, cb) {
    const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/gif', 'image/webp', 'application/pdf'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PNG, JPG, JPEG, GIF, WEBP, and PDF files are allowed.'), false);
    }
  }
});

// @desc    Submit a daily diary entry
// @route   POST /api/diary/submit
// @access  Private (Intern)
const submitDiaryEntry = async (req, res) => {
    try {
        const { category, description, otherDescription, hoursWorked, submittedDate } = req.body;
        const uploadedFiles = req.files || [];

        console.log('Diary submission received:');
        console.log('- Category:', category);
        console.log('- Submitted Date:', submittedDate);
        console.log('- Files count:', uploadedFiles.length);
        
        // Log uploaded files
        uploadedFiles.forEach((file, index) => {
            console.log(`File ${index + 1}: ${file.originalname}, Size: ${(file.size / 1024).toFixed(1)} KB`);
        });

        if (!category || !submittedDate) {
            return res.status(400).json({ message: 'Category and date are required' });
        }
        
        if (category !== 'other' && !description) {
            return res.status(400).json({ message: 'Description is required for this category' });
        }
        
        if (category === 'other' && !otherDescription) {
            return res.status(400).json({ message: 'Other description is required when category is "other"' });
        }

        // Check intern's connection status through Connection model
        const connection = await Connection.findOne({ 
            internId: req.user.id, 
            status: 'accepted' 
        }).populate('supervisorId', 'name email');
        
        if (!connection || !connection.supervisorId) {
            return res.status(400).json({ message: 'You must be connected to a supervisor to submit a diary entry' });
        }

        // Process uploaded files for database storage
        const processedFiles = uploadedFiles.map(file => ({
            name: file.originalname,
            size: `${(file.size / 1024).toFixed(1)} KB`,
            type: file.mimetype,
            data: `/uploads/${file.filename}` // Store file path instead of base64
        }));

        // Fix timezone issue - use local time instead of UTC
        const dateStr = submittedDate; // '2026-04-21'
        const [year, month, day] = dateStr.split('-').map(Number);
        const localDate = new Date(year, month - 1, day, 12, 0, 0); // noon local time

        
        const newEntry = await DiarySubmission.create({
            internId: req.user.id,
            supervisorId: connection.supervisorId._id,
            category,
            description: category === 'other' ? otherDescription : description,
            otherDescription,
            hoursWorked: hoursWorked || 8,
            submittedDate: localDate,
            files: processedFiles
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
        console.error('Full error in submitDiaryEntry:', error);
        console.error('Error stack:', error.stack);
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

// @desc    Get intern attendance progress
// @route   GET /api/diary/attendance/:internId
// @access  Private (Supervisor)
const getInternAttendance = async (req, res) => {
    try {
        const { internId } = req.params;
        const LeaveRequest = require('../models/LeaveRequest');

        // Get intern's connection details
        const connection = await Connection.findOne({
            internId: internId,
            supervisorId: req.user.id,
            status: 'accepted'
        }).populate('internId', 'name email employeeId');

        if (!connection) {
            return res.status(404).json({ message: 'Intern connection not found' });
        }

        // Calculate date range from connection date to today
        const connectionDate = connection.respondedAt || connection.createdAt;
        const today = new Date();
        today.setHours(23, 59, 59, 999); // End of today

        // Get all diary submissions for this intern in the date range
        const diarySubmissions = await DiarySubmission.find({
            internId: internId,
            submittedDate: {
                $gte: connectionDate,
                $lte: today
            }
        }).select('submittedDate');

        // Get approved leave requests for this intern
        const approvedLeaves = await LeaveRequest.find({
            internId: internId,
            status: 'approved',
            leaveDate: {
                $gte: connectionDate,
                $lte: today
            }
        }).select('leaveDate');

        // Helper function to format date to YYYY-MM-DD for uniqueness
        const formatDate = (date) => {
            return new Date(date).toISOString().split('T')[0];
        };

        // Count unique diary submission dates (only weekdays)
        const uniqueDiaryDates = new Set();
        diarySubmissions.forEach(diary => {
            const date = new Date(diary.submittedDate);
            const dayOfWeek = date.getDay();
            
            // Only count weekdays (Monday=1 to Friday=5)
            if (dayOfWeek >= 1 && dayOfWeek <= 5) {
                uniqueDiaryDates.add(formatDate(diary.submittedDate));
            }
        });

        // Count unique approved leave dates (only weekdays)
        const uniqueLeaveDates = new Set();
        approvedLeaves.forEach(leave => {
            const date = new Date(leave.leaveDate);
            const dayOfWeek = date.getDay();
            
            // Only count weekdays (Monday=1 to Friday=5)
            if (dayOfWeek >= 1 && dayOfWeek <= 5) {
                uniqueLeaveDates.add(formatDate(leave.leaveDate));
            }
        });

        // Calculate total weekdays from connection date to today
        const calculateWeekdays = (startDate, endDate) => {
            let count = 0;
            let currentDate = new Date(startDate);
            
            while (currentDate <= endDate) {
                const dayOfWeek = currentDate.getDay();
                if (dayOfWeek >= 1 && dayOfWeek <= 5) {
                    count++;
                }
                currentDate.setDate(currentDate.getDate() + 1);
            }
            
            return count;
        };

        const totalWeekdays = calculateWeekdays(connectionDate, today);
        const presentDays = uniqueDiaryDates.size;
        const leaveDays = uniqueLeaveDates.size;
        const workingDays = totalWeekdays - leaveDays; // Exclude approved leaves

        // Calculate attendance percentage with safety checks
        let attendancePercentage = 0;
        if (workingDays > 0) {
            attendancePercentage = Math.round((presentDays / workingDays) * 100);
            // Cap at 100%
            attendancePercentage = Math.min(attendancePercentage, 100);
        } else if (totalWeekdays === 0) {
            // If no weekdays have passed yet, show 0%
            attendancePercentage = 0;
        }

        console.log(`=== Attendance Calculation for ${connection.internId.name} ===`);
        console.log(`Connection Date: ${connectionDate.toDateString()}`);
        console.log(`Today: ${today.toDateString()}`);
        console.log(`Total Weekdays: ${totalWeekdays}`);
        console.log(`Approved Leave Days: ${leaveDays}`);
        console.log(`Working Days (excluding leaves): ${workingDays}`);
        console.log(`Present Days (unique diary dates): ${presentDays}`);
        console.log(`Attendance Percentage: ${attendancePercentage}%`);
        console.log('================================================');

        res.json({
            intern: {
                _id: connection.internId._id,
                name: connection.internId.name,
                email: connection.internId.email,
                employeeId: connection.internId.employeeId
            },
            attendance: {
                totalWeekdays,
                presentDays,
                leaveDays,
                workingDays,
                attendancePercentage,
                connectionDate: connectionDate,
                calculationPeriod: {
                    from: connectionDate.toDateString(),
                    to: today.toDateString()
                }
            }
        });

    } catch (error) {
        console.error('Full error in getInternAttendance:', error);
        console.error('Error stack:', error.stack);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get all submissions and leaves for a specific intern
// @route   GET /api/diary/intern/:internId
// @access  Private (Supervisor)
const getInternSubmissions = async (req, res) => {
    try {
        const { internId } = req.params;
        const LeaveRequest = require('../models/LeaveRequest');

        // Verify that this supervisor is actually connected to this intern
        const connection = await Connection.findOne({
            internId: internId,
            supervisorId: req.user.id,
            status: 'accepted'
        });

        if (!connection) {
            return res.status(403).json({ message: 'You are not authorized to view this intern\'s details' });
        }

        // Fetch all diary submissions for this intern
        const submissions = await DiarySubmission.find({ internId: internId })
            .sort({ submittedDate: -1 });

        // Fetch all leave requests for this intern
        const leaveRequests = await LeaveRequest.find({ internId: internId })
            .sort({ leaveDate: -1, startDate: -1 });

        res.json({ submissions, leaveRequests });
    } catch (error) {
        console.error('Error in getInternSubmissions:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

module.exports = {
    submitDiaryEntry,
    getTodayStatus,
    getMySubmissions,
    getPendingSubmissions,
    respondToDiaryEntry,
    getInternAttendance,
    getInternSubmissions,
    upload // Export upload middleware for use in routes
};
