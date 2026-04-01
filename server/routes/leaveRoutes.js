const express = require('express');
const router = express.Router();
const LeaveRequest = require('../models/LeaveRequest');
const Connection = require('../models/Connection');
const { protect } = require('../middleware/authMiddleware');

// @route   POST /api/leaves/submit
// @desc    Submit leave request
// @access  Private (Intern only)
router.post('/submit', protect, async (req, res) => {
  try {
    if (req.user.role !== 'intern') {
      return res.status(403).json({ message: 'Only interns can submit leave requests' });
    }

    const { leaveType, startDate, endDate, totalDays, reason } = req.body;

    // Find supervisor connection
    const connection = await Connection.findOne({
      intern: req.user.id,
      status: 'accepted'
    });

    if (!connection) {
      return res.status(400).json({ message: 'No supervisor connected' });
    }

    const leaveRequest = new LeaveRequest({
      intern: req.user.id,
      internName: req.user.name || req.user.email,
      internEmail: req.user.email,
      supervisor: connection.supervisor,
      supervisorEmail: connection.supervisorEmail,
      leaveType,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      totalDays,
      reason,
      status: 'pending'
    });

    await leaveRequest.save();

    res.status(201).json({
      message: 'Leave request submitted successfully',
      leaveRequest
    });
  } catch (error) {
    console.error('Leave submission error:', error);
    res.status(500).json({ message: 'Failed to submit leave request' });
  }
});

// @route   GET /api/leaves/my-requests
// @desc    Get intern's leave requests
// @access  Private (Intern only)
router.get('/my-requests', protect, async (req, res) => {
  try {
    if (req.user.role !== 'intern') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const requests = await LeaveRequest.find({ intern: req.user.id })
      .sort({ submittedAt: -1 });

    res.json(requests);
  } catch (error) {
    console.error('Fetch leave requests error:', error);
    res.status(500).json({ message: 'Failed to fetch leave requests' });
  }
});

// @route   GET /api/leaves/pending
// @desc    Get pending leave requests for supervisor
// @access  Private (Supervisor only)
router.get('/pending', protect, async (req, res) => {
  try {
    if (req.user.role !== 'supervisor') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const requests = await LeaveRequest.find({
      supervisorEmail: req.user.email,
      status: 'pending'
    }).sort({ submittedAt: -1 });

    res.json(requests);
  } catch (error) {
    console.error('Fetch pending leaves error:', error);
    res.status(500).json({ message: 'Failed to fetch pending requests' });
  }
});

// @route   GET /api/leaves/all
// @desc    Get all leave requests for supervisor
// @access  Private (Supervisor only)
router.get('/all', protect, async (req, res) => {
  try {
    if (req.user.role !== 'supervisor') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const requests = await LeaveRequest.find({
      supervisorEmail: req.user.email
    }).sort({ submittedAt: -1 });

    res.json(requests);
  } catch (error) {
    console.error('Fetch all leaves error:', error);
    res.status(500).json({ message: 'Failed to fetch leave requests' });
  }
});

// @route   PUT /api/leaves/respond/:id
// @desc    Respond to leave request (approve/reject)
// @access  Private (Supervisor only)
router.put('/respond/:id', protect, async (req, res) => {
  try {
    if (req.user.role !== 'supervisor') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { status, feedback } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const leaveRequest = await LeaveRequest.findOne({
      _id: req.params.id,
      supervisorEmail: req.user.email
    });

    if (!leaveRequest) {
      return res.status(404).json({ message: 'Leave request not found' });
    }

    leaveRequest.status = status;
    leaveRequest.supervisorFeedback = feedback || '';
    leaveRequest.reviewedAt = new Date();
    await leaveRequest.save();

    res.json({
      message: `Leave request ${status} successfully`,
      leaveRequest
    });
  } catch (error) {
    console.error('Leave response error:', error);
    res.status(500).json({ message: 'Failed to respond to leave request' });
  }
});

// @route   GET /api/leaves/stats
// @desc    Get leave statistics for supervisor
// @access  Private (Supervisor only)
router.get('/stats', protect, async (req, res) => {
  try {
    if (req.user.role !== 'supervisor') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const totalPending = await LeaveRequest.countDocuments({
      supervisorEmail: req.user.email,
      status: 'pending'
    });

    const totalApproved = await LeaveRequest.countDocuments({
      supervisorEmail: req.user.email,
      status: 'approved'
    });

    const totalRejected = await LeaveRequest.countDocuments({
      supervisorEmail: req.user.email,
      status: 'rejected'
    });

    // Get this week's approved
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - 7);
    const approvedThisWeek = await LeaveRequest.countDocuments({
      supervisorEmail: req.user.email,
      status: 'approved',
      reviewedAt: { $gte: weekStart }
    });

    // Get today's rejected
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const rejectedToday = await LeaveRequest.countDocuments({
      supervisorEmail: req.user.email,
      status: 'rejected',
      reviewedAt: { $gte: today }
    });

    res.json({
      totalPending,
      totalApproved,
      totalRejected,
      approvedThisWeek,
      rejectedToday
    });
  } catch (error) {
    console.error('Leave stats error:', error);
    res.status(500).json({ message: 'Failed to fetch statistics' });
  }
});

module.exports = router;
