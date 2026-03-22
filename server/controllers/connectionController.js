const Connection = require('../models/Connection');
const User = require('../models/User');

// @desc    Create a new connection request
// @route   POST /api/connections
// @access  Private (Intern)
const createRequest = async (req, res) => {
  try {
    const { name, idNumber, department, supervisorEmail, message } = req.body;
    
    // Check if a pending or accepted request already exists
    const existing = await Connection.findOne({ 
      intern: req.user._id, 
      status: { $in: ['pending', 'accepted'] } 
    });
    
    if (existing) {
      return res.status(400).json({ message: 'A pending or accepted request already exists' });
    }

    const connection = await Connection.create({
      intern: req.user._id,
      name,
      idNumber,
      department,
      supervisorEmail,
      message,
    });

    // Update user status
    await User.findByIdAndUpdate(req.user._id, { connectionStatus: 'pending' });

    res.status(201).json(connection);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all pending requests for a supervisor
// @route   GET /api/connections/pending
// @access  Private (Supervisor/Admin)
const getPendingRequests = async (req, res) => {
  try {
    // We assume supervisors are identified by their email or a role.
    // For now, let's filter by supervisorEmail explicitly sent or matching the logged-in user if they are a supervisor.
    const requests = await Connection.find({ 
      supervisorEmail: req.user.email,
      status: 'pending' 
    }).populate('intern', 'name email');
    
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Respond to a connection request
// @route   PUT /api/connections/:id
// @access  Private (Supervisor/Admin)
const respondToRequest = async (req, res) => {
  try {
    const { status } = req.body; // 'accepted' or 'declined'
    if (!['accepted', 'declined'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const connection = await Connection.findById(req.params.id);
    if (!connection) {
      return res.status(404).json({ message: 'Request not found' });
    }

    connection.status = status;
    await connection.save();

    // Update intern's user status
    await User.findByIdAndUpdate(connection.intern, { connectionStatus: status });

    res.json(connection);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get my connection status (for intern)
// @route   GET /api/connections/my-status
// @access  Private (Intern)
const getMyStatus = async (req, res) => {
  try {
    const connection = await Connection.findOne({ intern: req.user._id }).sort({ createdAt: -1 });
    res.json(connection);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createRequest,
  getPendingRequests,
  respondToRequest,
  getMyStatus
};
