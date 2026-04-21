const LeaveRequest = require('../models/LeaveRequest');
const User = require('../models/User');
const { logActivity } = require('../utils/logActivity');

// @desc    Submit a leave request
// @route   POST /api/leave/request
// @access  Private (Intern)
const submitLeaveRequest = async (req, res) => {
    try {
        const { startDate, endDate, reason } = req.body;

        if (!startDate || !endDate || !reason) {
            return res.status(400).json({ message: 'Start date, end date, and reason are required' });
        }

        const intern = await User.findById(req.user.id);
        if (!intern.supervisorId || intern.connectionStatus !== 'accepted') {
            return res.status(400).json({ message: 'You must be connected to a supervisor to request leave' });
        }

        const supervisor = await User.findOne({ _id: intern.supervisorId, role: 'supervisor' });
        if (!supervisor) {
            return res.status(400).json({ message: 'Supervisor not found' });
        }
        
        const leaveRequest = await LeaveRequest.create({
            internId: req.user.id,
            supervisorEmail: supervisor.email,
            supervisorId: supervisor._id,
            startDate: new Date(startDate),
            endDate: new Date(endDate),
            reason
        });

        await logActivity(req, {
            user: req.user,
            action: 'SUBMIT_LEAVE',
            module: 'leave',
            description: `${req.user.name} requested leave from ${startDate} to ${endDate}.`,
            targetType: 'leave',
            targetId: leaveRequest._id,
            status: 'success'
        });

        res.status(201).json({ message: 'Leave request submitted successfully', data: leaveRequest });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get my leave requests
// @route   GET /api/leave/my-requests
// @access  Private (Intern)
const getMyLeaveRequests = async (req, res) => {
    try {
        const requests = await LeaveRequest.find({ internId: req.user.id })
            .sort({ startDate: -1 });
        res.json(requests);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Get pending leave requests for a supervisor
// @route   GET /api/leave/pending
// @access  Private (Supervisor)
const getPendingLeaveRequests = async (req, res) => {
    try {
        const requests = await LeaveRequest.find({
            supervisorId: req.user.id,
            status: 'pending'
        }).populate('internId', 'name email university');

        res.json(requests);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

// @desc    Respond to a leave request
// @route   PUT /api/leave/respond/:id
// @access  Private (Supervisor)
const respondToLeaveRequest = async (req, res) => {
    try {
        const { status, feedback } = req.body;
        if (!['approved', 'rejected'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status' });
        }

        const request = await LeaveRequest.findById(req.params.id);
        if (!request) {
            return res.status(404).json({ message: 'Leave request not found' });
        }

        if (request.supervisorId.toString() !== req.user.id.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        request.status = status;
        request.supervisorFeedback = feedback || '';
        await request.save();

        await logActivity(req, {
            user: req.user,
            action: status === 'approved' ? 'APPROVE_LEAVE' : 'REJECT_LEAVE',
            module: 'leave',
            description: `${req.user.name} ${status} a leave request.`,
            targetType: 'leave',
            targetId: request._id,
            status: 'success'
        });

        res.json({ message: `Leave request ${status}`, data: request });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

module.exports = {
    submitLeaveRequest,
    getMyLeaveRequests,
    getPendingLeaveRequests,
    respondToLeaveRequest
};
