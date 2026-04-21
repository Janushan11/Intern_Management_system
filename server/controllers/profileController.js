const User = require('../models/User');
const { logActivity } = require('../utils/logActivity');

const normalizeArray = (value) => {
    if (Array.isArray(value)) {
        return value.map((item) => String(item).trim()).filter(Boolean);
    }

    if (typeof value === 'string') {
        return value
            .split(',')
            .map((item) => item.trim())
            .filter(Boolean);
    }

    return [];
};

const normalizeDocuments = (value) => {
    if (!Array.isArray(value)) return [];

    return value
        .map((item) => ({
            name: String(item?.name || '').trim(),
            url: String(item?.url || '').trim(),
        }))
        .filter((item) => item.name || item.url);
};

const normalizeEducation = (value) => {
    if (!Array.isArray(value)) return [];

    return value
        .map((item) => ({
            universityName: String(item?.universityName || '').trim(),
            degree: String(item?.degree || '').trim(),
            department: String(item?.department || '').trim(),
            startYear: String(item?.startYear || '').trim(),
            endYear: String(item?.endYear || '').trim(),
            gpa: String(item?.gpa || '').trim(),
        }))
        .filter((item) => item.universityName || item.degree || item.department || item.startYear || item.endYear || item.gpa);
};

const normalizeProjects = (value) => {
    if (!Array.isArray(value)) return [];

    return value
        .map((item) => ({
            title: String(item?.title || '').trim(),
            description: String(item?.description || '').trim(),
            technologies: normalizeArray(item?.technologies || []),
            experience: String(item?.experience || '').trim(),
        }))
        .filter((item) => item.title || item.description || item.technologies.length > 0 || item.experience);
};

const sanitizeProfile = (user) => ({
    _id: user._id,
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone || '',
    profilePicture: user.profilePicture || '',
    location: user.location || '',
    university: user.university || '',
    degreeField: user.degreeField || '',
    academicYear: user.academicYear || '',
    yearOrSemester: user.yearOrSemester || '',
    headline: user.headline || '',
    bio: user.bio || '',
    careerObjective: user.careerObjective || '',
    internshipInterests: user.internshipInterests || '',
    socialLinks: {
        linkedin: user.socialLinks?.linkedin || '',
        github: user.socialLinks?.github || '',
        portfolio: user.socialLinks?.portfolio || '',
    },
    skills: user.skills || [],
    technicalSkills: user.technicalSkills || [],
    softSkills: user.softSkills || [],
    tools: user.tools || [],
    education: user.education || [],
    projects: user.projects || [],
    cvPath: user.cvPath || '',
    cvFileName: user.cvFileName || '',
    certificates: user.certificates || [],
    supportingDocuments: user.supportingDocuments || [],
    organization: user.organization || '',
    companyId: user.companyId || user.organization || '',
    hiredCompanyId: user.hiredCompanyId || '',
    supervisorId: user.supervisorId || null,
    supervisorEmail: user.supervisorEmail || '',
    connectionStatus: user.connectionStatus || 'none',
    jobTitle: user.jobTitle || '',
    department: user.department || '',
    hrDepartment: user.hrDepartment || '',
    companyAddress: user.companyAddress || '',
    industryType: user.industryType || '',
    adminPreferences: user.adminPreferences || undefined,
});

const getMyProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('-password');
        if (!user) {
            return res.status(404).json({ message: 'Profile not found' });
        }

        return res.status(200).json(sanitizeProfile(user));
    } catch (error) {
        return res.status(500).json({ message: 'Failed to load profile', error: error.message });
    }
};

const updateMyProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({ message: 'Profile not found' });
        }

        user.name = String(req.body.name || user.name || '').trim();
        user.phone = String(req.body.phone || '').trim();
        user.profilePicture = String(req.body.profilePicture || user.profilePicture || '').trim();
        user.location = String(req.body.location || '').trim();
        user.workLocation = String(req.body.workLocation || '').trim();
        user.university = String(req.body.university || '').trim();
        user.degreeField = String(req.body.degreeField || '').trim();
        user.academicYear = String(req.body.academicYear || '').trim();
        user.yearOrSemester = String(req.body.yearOrSemester || '').trim();
        user.headline = String(req.body.headline || '').trim();
        user.bio = String(req.body.bio || '').trim();
        user.careerObjective = String(req.body.careerObjective || '').trim();
        user.internshipInterests = String(req.body.internshipInterests || '').trim();
        user.skills = normalizeArray(req.body.skills || []);
        user.technicalSkills = normalizeArray(req.body.technicalSkills || []);
        user.softSkills = normalizeArray(req.body.softSkills || []);
        user.tools = normalizeArray(req.body.tools || []);
        user.education = normalizeEducation(req.body.education || []);
        user.projects = normalizeProjects(req.body.projects || []);
        user.socialLinks = {
            linkedin: String(req.body.socialLinks?.linkedin || '').trim(),
            github: String(req.body.socialLinks?.github || '').trim(),
            portfolio: String(req.body.socialLinks?.portfolio || '').trim(),
        };
        user.cvPath = String(req.body.cvPath || user.cvPath || '').trim();
        user.cvFileName = String(req.body.cvFileName || user.cvFileName || '').trim();
        user.certificates = normalizeDocuments(req.body.certificates || []);
        user.supportingDocuments = normalizeDocuments(req.body.supportingDocuments || []);
        user.organization = String(req.body.organization || '').trim();
        user.companyId = String(req.body.companyId || user.companyId || user.organization || '').trim();
        user.hiredCompanyId = String(req.body.hiredCompanyId || user.hiredCompanyId || '').trim();
        user.jobTitle = String(req.body.jobTitle || '').trim();
        user.department = String(req.body.department || '').trim();
        user.hrDepartment = String(req.body.hrDepartment || '').trim();
        user.companyAddress = String(req.body.companyAddress || '').trim();
        user.industryType = String(req.body.industryType || '').trim();

        await user.save();
        await logActivity(req, {
            user,
            action: 'UPDATE_PROFILE',
            module: 'profile',
            description: `${user.name} updated profile details.`,
            targetType: 'user',
            targetId: user._id,
            targetLabel: user.email,
            status: 'success',
        });
        return res.status(200).json(sanitizeProfile(user));
    } catch (error) {
        return res.status(500).json({ message: 'Failed to update profile', error: error.message });
    }
};

const uploadProfilePhoto = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({ message: 'Profile not found' });
        }

        const profilePicture = String(req.body.profilePicture || '').trim();
        if (!profilePicture) {
            return res.status(400).json({ message: 'Profile image data is required' });
        }

        user.profilePicture = profilePicture;
        await user.save();

        await logActivity(req, {
            user,
            action: 'UPDATE_PROFILE_PHOTO',
            module: 'profile',
            description: `${user.name} updated the profile photo.`,
            targetType: 'user',
            targetId: user._id,
            targetLabel: user.email,
            status: 'success',
        });

        return res.status(200).json({ profilePicture: user.profilePicture });
    } catch (error) {
        return res.status(500).json({ message: 'Failed to upload profile image', error: error.message });
    }
};

const uploadCvDocument = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({ message: 'Profile not found' });
        }

        const cvPath = String(req.body.cvPath || '').trim();
        const cvFileName = String(req.body.cvFileName || '').trim();

        if (!cvPath && !cvFileName) {
            return res.status(400).json({ message: 'CV data is required' });
        }

        user.cvPath = cvPath || user.cvPath;
        user.cvFileName = cvFileName || user.cvFileName;
        await user.save();

        await logActivity(req, {
            user,
            action: 'UPLOAD_CV',
            module: 'profile',
            description: `${user.name} uploaded a CV document.`,
            targetType: 'user',
            targetId: user._id,
            targetLabel: user.cvFileName,
            status: 'success',
        });

        return res.status(200).json({ cvPath: user.cvPath, cvFileName: user.cvFileName });
    } catch (error) {
        return res.status(500).json({ message: 'Failed to upload CV', error: error.message });
    }
};

module.exports = {
    getMyProfile,
    updateMyProfile,
    uploadProfilePhoto,
    uploadCvDocument,
};
