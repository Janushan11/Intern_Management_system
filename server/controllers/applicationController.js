const mongoose = require('mongoose');
const Internship = require('../models/Internship');
const InternshipApplication = require('../models/InternshipApplication');
const { logActivity } = require('../utils/logActivity');

const applyForInternship = async (req, res) => {
    try {
        const { internshipId, coverLetter } = req.body;

        if (!mongoose.Types.ObjectId.isValid(internshipId)) {
            return res.status(404).json({ message: 'Internship not found' });
        }

        const internship = await Internship.findById(internshipId);
        if (!internship || internship.status !== 'approved') {
            return res.status(404).json({ message: 'Internship not found' });
        }

        const application = await InternshipApplication.create({
            internshipId,
            hrId: internship.hrId || internship.createdBy || null,
            userId: req.user._id,
            internId: req.user._id,
            internName: req.user.name,
            internEmail: req.user.email,
            companyName: internship.companyName || '',
            jobTitle: internship.jobTitle || internship.title || '',
            internPhone: req.user.phone || '',
            internshipTitle: internship.title,
            cvUrl: req.user.cvPath || req.user.cvFileName || '',
            coverLetter: String(coverLetter || '').trim(),
            status: 'pending',
            appliedAt: new Date(),
        });

        internship.applicationCount = await InternshipApplication.countDocuments({ internshipId });
        await internship.save();

        await logActivity(req, {
            user: req.user,
            action: 'APPLY_INTERNSHIP',
            module: 'internships',
            description: `${req.user.name} applied to internship "${internship.title}".`,
            targetType: 'internship',
            targetId: internship._id,
            targetLabel: internship.title,
            status: 'success',
            metadata: {
                applicationId: application._id,
                companyName: internship.companyName,
            },
        });

        return res.status(201).json(application);
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ message: 'You have already applied for this internship' });
        }

        return res.status(500).json({ message: 'Failed to submit application' });
    }
};

const getMyApplications = async (req, res) => {
    try {
        const applications = await InternshipApplication.find({ internId: req.user._id })
            .populate('internshipId')
            .sort({ appliedAt: -1, createdAt: -1 });

        return res.json(applications);
    } catch (error) {
        return res.status(500).json({ message: 'Failed to load applications' });
    }
};

module.exports = {
    applyForInternship,
    getMyApplications,
};
