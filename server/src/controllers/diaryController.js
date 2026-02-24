const DiaryEntry = require('../models/DiaryEntry');
const Leave = require('../models/Leave');
const WeeklyProgress = require('../models/WeeklyProgress');

// POST /api/diary
const createEntry = async (req, res) => {
  try {
    const entry = await DiaryEntry.create({ ...req.body, intern: req.user._id });
    res.status(201).json(entry);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/diary/me
const myEntries = async (req, res) => {
  try {
    const entries = await DiaryEntry.find({ intern: req.user._id }).sort({ date: -1 });
    res.json(entries);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/diary/supervisor
const supervisorEntries = async (req, res) => {
  try {
    const entries = await DiaryEntry.find({ supervisor: req.user._id })
      .populate('intern', 'name email')
      .sort({ date: -1 });
    res.json(entries);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/diary/:id/approve
const reviewEntry = async (req, res) => {
  try {
    const { status, supervisorComment } = req.body;
    const entry = await DiaryEntry.findOneAndUpdate(
      { _id: req.params.id, supervisor: req.user._id },
      { status, supervisorComment, supervisor: req.user._id },
      { new: true }
    );
    if (!entry) return res.status(404).json({ message: 'Entry not found or not authorized' });
    res.json(entry);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/diary/leave
const applyLeave = async (req, res) => {
  try {
    const leave = await Leave.create({ ...req.body, intern: req.user._id });
    res.status(201).json(leave);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/diary/leave/me
const myLeaves = async (req, res) => {
  try {
    const leaves = await Leave.find({ intern: req.user._id }).sort({ createdAt: -1 });
    res.json(leaves);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/diary/leave/:id
const updateLeave = async (req, res) => {
  try {
    const leave = await Leave.findOneAndUpdate(
      { _id: req.params.id, supervisor: req.user._id },
      { status: req.body.status },
      { new: true }
    );
    if (!leave) {
      // Allow supervisor to claim the leave if not yet assigned
      const unassigned = await Leave.findByIdAndUpdate(
        req.params.id,
        { status: req.body.status, supervisor: req.user._id },
        { new: true }
      );
      if (!unassigned) return res.status(404).json({ message: 'Leave not found' });
      return res.json(unassigned);
    }
    res.json(leave);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/diary/progress
const addProgress = async (req, res) => {
  try {
    const progress = await WeeklyProgress.create({ ...req.body, supervisor: req.user._id });
    res.status(201).json(progress);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/diary/progress/:internId
const getProgress = async (req, res) => {
  try {
    const records = await WeeklyProgress.find({ intern: req.params.internId })
      .populate('supervisor', 'name email')
      .sort({ week: -1 });
    res.json(records);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { createEntry, myEntries, supervisorEntries, reviewEntry, applyLeave, myLeaves, updateLeave, addProgress, getProgress };
