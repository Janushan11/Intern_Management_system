const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { logActivity } = require('../utils/logActivity');

const PUBLIC_REGISTRATION_ROLES = ['intern', 'supervisor', 'hr'];

const normalizeSkills = (skills) => {
    if (Array.isArray(skills)) {
        return skills.map((skill) => String(skill).trim()).filter(Boolean);
    }

    if (typeof skills === 'string') {
        return skills.split(',').map((skill) => skill.trim()).filter(Boolean);
    }

    return [];
};

const validateRoleSpecificFields = (role, fields) => {
    if (role === 'intern') {
        if (!fields.university) return 'University / Institute is required for intern registration';
        if (!fields.degreeField) return 'Degree / Field of Study is required for intern registration';
        if (!fields.academicYear) return 'Academic Year is required for intern registration';
    }

    if (role === 'supervisor') {
        if (!fields.organization) return 'Organization is required for supervisor registration';
        if (!fields.department) return 'Department is required for supervisor registration';
        if (!fields.areaOfSupervision) return 'Area of Supervision is required for supervisor registration';
        if (!fields.workLocation) return 'Work Location is required for supervisor registration';
    }

    if (role === 'hr') {
        if (!fields.organization) return 'Organization is required for Job Giver (HR) registration';
        if (!fields.hrDepartment) return 'HR Department is required for Job Giver (HR) registration';
        if (!fields.companyAddress) return 'Company Address is required for Job Giver (HR) registration';
        if (!fields.industryType) return 'Industry Type is required for Job Giver (HR) registration';
    }

    return '';
};

const buildAuthResponse = (user) => {
    if (!process.env.JWT_SECRET) {
        console.error('CRITICAL: JWT_SECRET is missing in process.env during buildAuthResponse');
    }
    const token = jwt.sign(
        {
            id: user._id,
            role: user.role,
            email: user.email,
        },
        process.env.JWT_SECRET,
        { expiresIn: '7d' },
    );

    return {
        message: 'Login successful',
        token,
        _id: user._id,
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
    };
};

const sanitizeUser = (user) => ({
    _id: user._id,
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone || '',
    university: user.university || '',
    degreeField: user.degreeField || '',
    academicYear: user.academicYear || '',
    skills: user.skills || [],
    cvFileName: user.cvFileName || '',
    organization: user.organization || '',
    jobTitle: user.jobTitle || '',
    department: user.department || '',
    employeeId: user.employeeId || '',
    areaOfSupervision: user.areaOfSupervision || '',
    workLocation: user.workLocation || '',
    hrDepartment: user.hrDepartment || '',
    companyAddress: user.companyAddress || '',
    industryType: user.industryType || '',
});

const registerUser = async (req, res) => {
    try {
        const {
            name,
            email,
            password,
            role,
            phone = '',
            university = '',
            degreeField = '',
            academicYear = '',
            skills = [],
            cvFileName = '',
            organization = '',
            jobTitle = '',
            department = '',
            employeeId = '',
            areaOfSupervision = '',
            workLocation = '',
            hrDepartment = '',
            companyAddress = '',
            industryType = '',
        } = req.body;

        if (!name || !email || !password || !role) {
            return res.status(400).json({ message: 'Name, email, password, and role are required' });
        }

        const normalizedRole = String(role).toLowerCase().trim();

        // Public registration is intentionally limited to non-admin roles.
        if (!PUBLIC_REGISTRATION_ROLES.includes(normalizedRole)) {
            return res.status(403).json({ message: 'Admin accounts cannot be created through public registration' });
        }

        const normalizedFields = {
            university: university.trim(),
            degreeField: degreeField.trim(),
            academicYear: academicYear.trim(),
            skills: normalizeSkills(skills),
            cvFileName: cvFileName.trim(),
            organization: organization.trim(),
            jobTitle: jobTitle.trim(),
            department: department.trim(),
            employeeId: employeeId.trim(),
            areaOfSupervision: areaOfSupervision.trim(),
            workLocation: workLocation.trim(),
            hrDepartment: hrDepartment.trim(),
            companyAddress: companyAddress.trim(),
            industryType: industryType.trim(),
        };

        const roleValidationMessage = validateRoleSpecificFields(normalizedRole, normalizedFields);
        if (roleValidationMessage) {
            return res.status(400).json({ message: roleValidationMessage });
        }

        const normalizedEmail = email.toLowerCase().trim();
        const existingUser = await User.findOne({ email: normalizedEmail });

        if (existingUser) {
            return res.status(409).json({ message: 'An account already exists for this email address' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            role: normalizedRole,
            phone: phone.trim(),
            university: normalizedFields.university,
            degreeField: normalizedFields.degreeField,
            academicYear: normalizedFields.academicYear,
            skills: normalizedFields.skills,
            cvFileName: normalizedFields.cvFileName,
            organization: normalizedFields.organization,
            jobTitle: normalizedFields.jobTitle,
            department: normalizedFields.department,
            employeeId: normalizedFields.employeeId,
            areaOfSupervision: normalizedFields.areaOfSupervision,
            workLocation: normalizedFields.workLocation,
            hrDepartment: normalizedFields.hrDepartment,
            companyAddress: normalizedFields.companyAddress,
            industryType: normalizedFields.industryType,
        });

        await logActivity(req, {
            user,
            action: 'REGISTER',
            module: 'auth',
            description: `${user.name} created a new ${user.role} account.`,
            targetType: 'user',
            targetId: user._id,
            targetLabel: user.email,
            status: 'success',
            metadata: {
                registeredRole: user.role,
            },
        });

        return res.status(201).json(buildAuthResponse(user));
    } catch (error) {
        return res.status(500).json({ message: 'Could not create account', error: error.message });
    }
};

const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required' });
        }

        const user = await User.findOne({ email: email.toLowerCase().trim() });

        if (!user) {
            await logActivity(req, {
                userName: email,
                userRole: 'guest',
                action: 'LOGIN',
                module: 'auth',
                description: `Failed login attempt for ${email.toLowerCase().trim()}.`,
                targetType: 'user',
                targetLabel: email.toLowerCase().trim(),
                status: 'failed',
            });
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const passwordMatches = await bcrypt.compare(password, user.password);

        if (!passwordMatches) {
            await logActivity(req, {
                user,
                action: 'LOGIN',
                module: 'auth',
                description: `${user.name} failed a login attempt.`,
                targetType: 'user',
                targetId: user._id,
                targetLabel: user.email,
                status: 'failed',
            });
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        await logActivity(req, {
            user,
            action: 'LOGIN',
            module: 'auth',
            description: `${user.name} logged into the platform.`,
            targetType: 'user',
            targetId: user._id,
            targetLabel: user.email,
            status: 'success',
        });

        return res.status(200).json(buildAuthResponse(user));
    } catch (error) {
        console.error('Login Error:', error);
        return res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const logoutUser = async (req, res) => {
    try {
        if (req.user) {
            await logActivity(req, {
                user: req.user,
                action: 'LOGOUT',
                module: 'auth',
                description: `${req.user.name} logged out.`,
                status: 'success',
            });
        }
        return res.status(200).json({ message: 'Logged out successfully' });
    } catch (error) {
        return res.status(500).json({ message: 'Could not log out', error: error.message });
    }
};

const getCurrentUser = async (req, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({ message: 'Not authenticated' });
        }
        return res.json(sanitizeUser(req.user));
    } catch (error) {
        return res.status(500).json({ message: 'Failed to retrieve user', error: error.message });
    }
};

module.exports = {
    registerUser,
    loginUser,
    logoutUser,
    getCurrentUser,
};
