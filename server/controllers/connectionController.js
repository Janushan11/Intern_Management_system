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
    console.log('========================================');
    console.log('Getting requests for supervisor:', req.user.email);
    console.log('User role:', req.user.role);
    console.log('User ID:', req.user._id);
    
    // Debug: Check all connections to see what's in the database
    const allConnections = await Connection.find({}).select('supervisorEmail status intern').lean();
    console.log('ALL connections in DB:', allConnections.length);
    console.log('ALL connections:', allConnections.map(c => ({ 
      id: c._id, 
      supEmail: c.supervisorEmail, 
      status: c.status,
      intern: c.intern
    })));
    
    // Filter requests by the logged-in supervisor's email
    const query = { 
      supervisorEmail: req.user.email,
      status: 'pending' 
    };
    console.log('Query being used:', JSON.stringify(query));
    
    const requests = await Connection.find(query).populate('intern', 'name email');
    
    console.log('Found pending requests:', requests.length);
    console.log('Requests:', requests.map(r => ({
      id: r._id,
      internName: r.intern?.name,
      internEmail: r.intern?.email,
      supervisorEmail: r.supervisorEmail,
      status: r.status
    })));
    console.log('========================================');
    
    res.json(requests);
  } catch (error) {
    console.error('Error getting pending requests:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Respond to a connection request
// @route   PUT /api/connections/:id
// @access  Private (Supervisor/Admin)
const respondToRequest = async (req, res) => {
  try {
    const { status, reason } = req.body; // 'accepted' or 'declined', with optional reason
    if (!['accepted', 'declined'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const connection = await Connection.findById(req.params.id);
    if (!connection) {
      return res.status(404).json({ message: 'Request not found' });
    }

    connection.status = status;
    if (status === 'declined' && reason) {
      connection.declineReason = reason;
    }
    await connection.save();

    // Update intern's user status
    await User.findByIdAndUpdate(connection.intern, { connectionStatus: status });

    console.log(`Connection ${status}:`, {
      connectionId: connection._id,
      internId: connection.intern,
      supervisorEmail: connection.supervisorEmail,
      status: status,
      declineReason: reason || 'N/A'
    });

    res.json(connection);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get my connection status (for intern)
// @route   GET /api/connections/my-status
// @access   Private (Intern)
const getMyStatus = async (req, res) => {
  try {
    console.log('Getting status for user:', req.user._id, req.user.email);
    const connection = await Connection.findOne({ intern: req.user._id }).sort({ createdAt: -1 });
    console.log('Found connection:', connection);
    console.log('Connection details:', {
      id: connection?._id,
      supervisorEmail: connection?.supervisorEmail,
      status: connection?.status,
      declineReason: connection?.declineReason,
      createdAt: connection?.createdAt,
      updatedAt: connection?.updatedAt
    });
    
    // DEBUG: If status mismatch detected, log warning
    if (connection && connection.status === 'accepted') {
      console.warn('⚠️ DEBUG: Connection shows ACCEPTED status - verify this is correct!');
      console.warn('   Connection ID:', connection._id);
      console.warn('   Supervisor:', connection.supervisorEmail);
      console.warn('   Created:', connection.createdAt);
    }
    
    res.json(connection);
  } catch (error) {
    console.error('Error getting my status:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete my connection request (for intern)
// @route   DELETE /api/connections/my-request
// @access  Private (Intern)
const deleteMyRequest = async (req, res) => {
  try {
    const connection = await Connection.findOne({ 
      intern: req.user._id, 
      status: { $in: ['pending', 'declined'] }
    }).sort({ createdAt: -1 });
    
    if (!connection) {
      return res.status(404).json({ message: 'No pending or declined request found' });
    }

    await Connection.findByIdAndDelete(connection._id);
    
    // Update user status back to null
    await User.findByIdAndUpdate(req.user._id, { connectionStatus: null });

    res.json({ message: 'Connection request deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update my connection request (for intern)
// @route   PUT /api/connections/:id
// @access  Private (Intern)
const updateMyRequest = async (req, res) => {
  try {
    console.log('=== UPDATE REQUEST START ===');
    console.log('User ID:', req.user._id);
    console.log('Connection ID from params:', req.params.id);
    console.log('Request body:', req.body);
    
    const { name, idNumber, department, supervisorEmail, message } = req.body;
    
    // Find the connection by ID and verify it belongs to this user
    const connection = await Connection.findOne({ _id: req.params.id, intern: req.user._id });
    
    console.log('Found connection:', connection);
    
    if (!connection) {
      console.log('No connection found for user with this ID');
      return res.status(404).json({ message: 'Connection request not found' });
    }

    console.log('Connection status:', connection.status);

    // Update connection fields
    const originalSupervisorEmail = connection.supervisorEmail;
    console.log('Original supervisor email:', originalSupervisorEmail);
    console.log('New supervisor email:', supervisorEmail);
    
    if (name) connection.name = name;
    if (idNumber) connection.idNumber = idNumber;
    if (department) connection.department = department;
    if (supervisorEmail) connection.supervisorEmail = supervisorEmail;
    if (message !== undefined) connection.message = message;

    console.log('Updated connection data:', {
      name: connection.name,
      idNumber: connection.idNumber,
      department: connection.department,
      supervisorEmail: connection.supervisorEmail,
      message: connection.message
    });

    await connection.save();
    console.log('Connection saved successfully');

    // Reset status to pending and clear declineReason if supervisorEmail changed
    if (supervisorEmail && originalSupervisorEmail !== supervisorEmail) {
      console.log('Supervisor email changed, resetting status');
      connection.status = 'pending';
      connection.declineReason = undefined;
      await connection.save();
      console.log('Reset to pending due to supervisor email change');
      
      // Update user status back to pending
      await User.findByIdAndUpdate(req.user._id, { connectionStatus: 'pending' });
    } else {
      console.log('Supervisor email not changed or no new email provided');
    }

    res.json(connection);
  } catch (error) {
    console.error('=== UPDATE ERROR ===');
    console.error('Error:', error);
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createRequest,
  getPendingRequests,
  respondToRequest,
  getMyStatus,
  deleteMyRequest,
  updateMyRequest
};
