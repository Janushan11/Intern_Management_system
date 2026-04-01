const mongoose = require('mongoose');
const Connection = require('../models/Connection');
const User = require('../models/User');
const InternshipApplication = require('../models/InternshipApplication');
const { logActivity } = require('../utils/logActivity');

const normalizeText = (value) => String(value || '').trim();

const resolveInternCompanyId = async (intern) => {
    const currentCompanyId = normalizeText(intern?.hiredCompanyId);
    if (currentCompanyId) {
        return currentCompanyId;
    }

    const latestAcceptedApplication = await InternshipApplication.findOne({
        internId: intern?._id,
        status: { $in: ['accepted', 'hired'] },
    }).sort({ respondedAt: -1, updatedAt: -1, createdAt: -1 });

    const derivedCompanyId = normalizeText(latestAcceptedApplication?.companyName);

    if (derivedCompanyId && intern) {
        intern.hiredCompanyId = derivedCompanyId;
        await intern.save();
    }

    return derivedCompanyId;
};

const findSupervisor = async ({ supervisorId, supervisorEmail }) => {
    if (supervisorId && mongoose.Types.ObjectId.isValid(supervisorId)) {
        return User.findOne({ _id: supervisorId, role: 'supervisor' });
    }

    const normalizedEmail = normalizeText(supervisorEmail).toLowerCase();
    if (!normalizedEmail) {
        return null;
    }

    return User.findOne({ email: normalizedEmail, role: 'supervisor' });
};

const sendConnectionRequest = async (req, res) => {
    try {
        const { supervisorId, supervisorEmail, idNumber, department, message } = req.body;
        const intern = await User.findById(req.user.id);

        if (!intern) {
            return res.status(404).json({ message: 'Intern account not found' });
        }

        const hiredCompanyId = await resolveInternCompanyId(intern);
        if (!hiredCompanyId) {
            return res.status(400).json({ message: 'No hired company is assigned to your account yet' });
        }

        const existingActiveConnection = await Connection.findOne({
            internId: intern._id,
            status: { $in: ['pending', 'accepted'] },
        });

        if (existingActiveConnection) {
            return res.status(400).json({ message: 'You already have a pending or active supervisor connection' });
        }

        const supervisor = await findSupervisor({ supervisorId, supervisorEmail });
        if (!supervisor) {
            return res.status(404).json({ message: 'Supervisor not found' });
        }

        const supervisorCompanyId = normalizeText(supervisor.companyId || supervisor.organization);
        if (!supervisorCompanyId || supervisorCompanyId !== hiredCompanyId) {
            return res.status(403).json({ message: 'You can only request supervisors from your hired company' });
        }

        const connection = await Connection.create({
            internId: intern._id,
            supervisorEmail: supervisor.email,
            supervisorId: supervisor._id,
            hiredCompanyId,
            supervisorCompanyId,
            idNumber: normalizeText(idNumber),
            department: normalizeText(department),
            message: normalizeText(message),
            rejectionMessage: '',
        });

        intern.connectionStatus = 'pending';
        intern.supervisorId = supervisor._id;
        intern.supervisorEmail = supervisor.email;
        intern.hiredCompanyId = hiredCompanyId;
        await intern.save();

        await logActivity(req, {
            user: req.user,
            action: 'CONNECTION_REQUEST',
            module: 'connection',
            description: `${req.user.name} sent a connection request to ${supervisor.email}.`,
            targetType: 'connection',
            targetId: connection._id,
            status: 'success',
        });

        return res.status(201).json({ message: 'Connection request sent successfully', data: connection });
    } catch (error) {
        return res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const getPendingRequests = async (req, res) => {
    try {
        const requests = await Connection.find({
            supervisorId: req.user.id,
            status: 'pending',
        })
            .populate('internId', 'name email university hiredCompanyId')
            .sort({ createdAt: -1 });

        return res.json(requests);
    } catch (error) {
        return res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const respondToRequest = async (req, res) => {
    try {
        const status = normalizeText(req.body.status).toLowerCase();
        const rejectionMessage = normalizeText(req.body.rejectionMessage || req.body.message);

        if (!['accepted', 'declined'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status' });
        }

        if (status === 'declined' && !rejectionMessage) {
            return res.status(400).json({ message: 'A rejection message is required' });
        }

        const connection = await Connection.findById(req.params.id);
        if (!connection) {
            return res.status(404).json({ message: 'Connection request not found' });
        }

        if (String(connection.supervisorId) !== String(req.user.id)) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        const intern = await User.findById(connection.internId);
        if (!intern) {
            return res.status(404).json({ message: 'Intern account not found' });
        }

        const supervisorCompanyId = normalizeText(req.user.companyId || req.user.organization);
        const hiredCompanyId = await resolveInternCompanyId(intern);

        if (!supervisorCompanyId || !hiredCompanyId || supervisorCompanyId !== hiredCompanyId) {
            return res.status(403).json({ message: 'This connection request does not belong to your company' });
        }

        if (status === 'accepted') {
            const otherAcceptedConnection = await Connection.findOne({
                internId: connection.internId,
                status: 'accepted',
                _id: { $ne: connection._id },
            });

            if (otherAcceptedConnection) {
                return res.status(400).json({ message: 'This intern already has an active supervisor connection' });
            }

            connection.status = 'accepted';
            connection.rejectionMessage = '';
            intern.connectionStatus = 'accepted';
            intern.supervisorId = req.user._id;
            intern.supervisorEmail = req.user.email;
        } else {
            connection.status = 'declined';
            connection.rejectionMessage = rejectionMessage;
            intern.connectionStatus = 'declined';
            intern.supervisorId = null;
            intern.supervisorEmail = '';
        }

        connection.respondedAt = Date.now();
        await connection.save();
        await intern.save();

        await logActivity(req, {
            user: req.user,
            action: status === 'accepted' ? 'ACCEPT_CONNECTION' : 'DECLINE_CONNECTION',
            module: 'connection',
            description: `${req.user.name} ${status} a connection request from an intern.`,
            targetType: 'connection',
            targetId: connection._id,
            status: 'success',
        });

        return res.json({ message: `Connection request ${status}`, data: connection });
    } catch (error) {
        return res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const getMyStatus = async (req, res) => {
    try {
        const connection = await Connection.findOne({ internId: req.user.id })
            .sort({ createdAt: -1 })
            .populate('supervisorId', 'name email organization companyId jobTitle department');

        return res.json(connection);
    } catch (error) {
        return res.status(500).json({ message: 'Server error', error: error.message });
    }
};

module.exports = {
    sendConnectionRequest,
    getPendingRequests,
    respondToRequest,
    getMyStatus,
};
