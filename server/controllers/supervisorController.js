const User = require('../models/User');
const InternshipApplication = require('../models/InternshipApplication');
const Connection = require('../models/Connection');
const DiarySubmission = require('../models/DiarySubmission');
const LeaveRequest = require('../models/LeaveRequest');

// Helper to safely escape regex special characters from company names
function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * FIXED: resolveInternCompanyId
 *
 * Old code derived companyId ONLY from application.companyName which is a flat
 * string and may not match the supervisor's stored companyId/organization field.
 *
 * New code:
 * 1. Populates the internshipId on the application to get the actual post's company fields.
 * 2. Tries multiple fields in priority order: post.companyId → post.organization → post.companyName
 *    → application.companyId → application.companyName
 * 3. Saves the resolved value back to intern.hiredCompanyId for future requests.
 */
const resolveInternCompanyId = async (intern) => {
    if (intern?.hiredCompanyId) {
        console.log('[resolveInternCompanyId] Using existing hiredCompanyId:', intern.hiredCompanyId);
        return String(intern.hiredCompanyId).trim();
    }

    // FIXED: Find all accepted applications and sort properly by respondedAt date
    const latestAcceptedApplication = await InternshipApplication.findOne({
        internId: intern?._id,
        status: { $in: ['accepted', 'hired'] },
    })
        .sort({ respondedAt: -1, updatedAt: -1, createdAt: -1 })
        .populate('internshipId', 'companyName companyId organization');

    console.log('[resolveInternCompanyId] Latest application found:', {
        companyName: latestAcceptedApplication?.companyName,
        companyId: latestAcceptedApplication?.internshipId?.companyId,
        organization: latestAcceptedApplication?.internshipId?.organization,
        respondedAt: latestAcceptedApplication?.respondedAt
    });

    // FIXED: Use application.companyName directly (this comes from HR post)
    const derivedCompanyId = String(
        latestAcceptedApplication?.companyName ||  // Use the application's companyName first
        latestAcceptedApplication?.internshipId?.companyId ||
        latestAcceptedApplication?.internshipId?.organization ||
        latestAcceptedApplication?.companyId ||
        ''
    ).trim();

    console.log('[resolveInternCompanyId] Derived companyId:', derivedCompanyId, '| intern:', intern?._id);

    if (derivedCompanyId && intern) {
        intern.hiredCompanyId = derivedCompanyId;
        await intern.save();
        console.log('[resolveInternCompanyId] Saved hiredCompanyId to intern profile:', derivedCompanyId);
    }

    return derivedCompanyId;
};

const getSupervisorDashboard = async (req, res) => {
    try {
        const supervisorId = req.user._id;

        const [totalActiveInterns, pendingDiariesCount, pendingLeavesCount] = await Promise.all([
            Connection.countDocuments({ supervisorId, status: 'accepted' }),
            DiarySubmission.countDocuments({ supervisorId, status: 'pending' }),
            LeaveRequest.countDocuments({
                $or: [{ supervisorId }, { supervisorEmail: req.user.email }],
                status: 'pending',
            }),
        ]);

        const startOfToday = new Date();
        startOfToday.setHours(0, 0, 0, 0);
        const todayDiariesCount = await DiarySubmission.countDocuments({
            supervisorId,
            createdAt: { $gte: startOfToday },
        });

        return res.status(200).json({
            role: 'supervisor',
            summary: {
                totalActiveInterns,
                pendingDiariesCount,
                pendingLeavesCount,
                todayDiariesCount,
                assignedInterns: totalActiveInterns,
            },
            user: {
                name: req.user.name,
                email: req.user.email,
            },
        });
    } catch (error) {
        return res.status(500).json({ message: 'Could not load supervisor dashboard', error: error.message });
    }
};

const getSupervisors = async (req, res) => {
    try {
        const requestedInternId = String(req.query.internId || '').trim();
        const requestedCompanyId = String(req.query.companyId || '').trim();
        let companyId = requestedCompanyId;

        if (requestedInternId) {
            if (req.user.role === 'intern' && String(req.user._id) !== requestedInternId) {
                return res.status(403).json({ message: 'You can only load supervisors for your own account' });
            }

            const intern = await User.findById(requestedInternId).select('hiredCompanyId');
            if (!intern) {
                return res.status(404).json({ message: 'Intern not found' });
            }

            companyId = await resolveInternCompanyId(intern);
        } else if (req.user.role === 'intern') {
            const intern = await User.findById(req.user._id).select('hiredCompanyId');
            companyId = await resolveInternCompanyId(intern);
        }

        if (!companyId) {
            console.warn('[getSupervisors] No companyId resolved for user:', req.user._id);
            return res.json({ companyName: '', supervisors: [] });
        }

        const normalizedCompanyId = companyId.toLowerCase().trim();
        const safeRegex = new RegExp('^' + escapeRegex(normalizedCompanyId) + '$', 'i');

        console.log('[getSupervisors] Searching supervisors for company:', companyId);

        /**
         * FIXED: Supervisor query now checks companyId, organization, AND companyName fields.
         * Old code only checked companyId and organization — missing supervisors who store
         * their company under companyName.
         */
        const supervisors = await User.find({
            role: 'supervisor',
            isActive: true,
            isVisibleToEmployees: true,
            $or: [
                { companyId: { $regex: safeRegex } },
                { organization: { $regex: safeRegex } },
                { companyName: { $regex: safeRegex } },
            ],
        })
            .select('name email department jobTitle areaOfSupervision workLocation companyId organization companyName')
            .sort({ name: 1 });

        console.log('[getSupervisors] Found:', supervisors.length, 'supervisors for company:', companyId);

        if (supervisors.length === 0) {
            console.warn(
                `[getSupervisors] ⚠️  No supervisors found for company "${companyId}". ` +
                `Verify in DB that supervisor documents have:\n` +
                `  - role: "supervisor"\n` +
                `  - isActive: true\n` +
                `  - isVisibleToEmployees: true\n` +
                `  - companyId OR organization OR companyName === "${companyId}" (case-insensitive)` 
            );
        } else {
            supervisors.forEach((s) => {
                console.log(`  → ${s.name} | companyId: ${s.companyId} | organization: ${s.organization} | companyName: ${s.companyName}`);
            });
        }

        return res.json({
            companyName: companyId,
            supervisors: supervisors.map((supervisor) => ({
                _id: supervisor._id,
                id: supervisor._id,
                name: supervisor.name,
                email: supervisor.email,
                department: supervisor.department || '',
                jobTitle: supervisor.jobTitle || '',
                areaOfSupervision: supervisor.areaOfSupervision || '',
                workLocation: supervisor.workLocation || '',
                companyId: supervisor.companyId || supervisor.organization || supervisor.companyName || '',
                companyName: supervisor.organization || supervisor.companyId || supervisor.companyName || '',
            })),
        });
    } catch (error) {
        return res.status(500).json({ message: 'Could not load supervisors', error: error.message });
    }
};

const updateOnboarding = async (req, res) => {
    try {
        const { organization, isVisibleToEmployees } = req.body;

        if (!organization) {
            return res.status(400).json({ message: 'Organization (company name) is required' });
        }

        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        user.organization = organization;
        user.companyId = organization; // Simple mapping for now
        user.isVisibleToEmployees = isVisibleToEmployees;
        user.isFirstLogin = false;

        await user.save();

        return res.status(200).json({
            message: 'Onboarding completed successfully',
            user: {
                organization: user.organization,
                isVisibleToEmployees: user.isVisibleToEmployees,
                isFirstLogin: user.isFirstLogin,
            },
        });
    } catch (error) {
        return res.status(500).json({ message: 'Could not update onboarding status', error: error.message });
    }
};

module.exports = {
    getSupervisorDashboard,
    getSupervisors,
    updateOnboarding,
};
