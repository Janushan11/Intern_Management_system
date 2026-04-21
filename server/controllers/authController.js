const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { logActivity } = require('../utils/logActivity');
const { sendEmail, verifyEmailTransporter } = require('../utils/sendEmail');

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
        organization: user.organization || '',
        companyId: user.companyId || user.organization || '',
        hiredCompanyId: user.hiredCompanyId || '',
        supervisorId: user.supervisorId || null,
        supervisorEmail: user.supervisorEmail || '',
        connectionStatus: user.connectionStatus || 'none',
        isFirstLogin: user.isFirstLogin ?? true,
        isVisibleToEmployees: user.isVisibleToEmployees ?? false,
        adminPreferences: user.adminPreferences || undefined,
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
    companyId: user.companyId || user.organization || '',
    hiredCompanyId: user.hiredCompanyId || '',
    supervisorId: user.supervisorId || null,
    supervisorEmail: user.supervisorEmail || '',
    connectionStatus: user.connectionStatus || 'none',
    jobTitle: user.jobTitle || '',
    department: user.department || '',
    employeeId: user.employeeId || '',
    areaOfSupervision: user.areaOfSupervision || '',
    workLocation: user.workLocation || '',
    hrDepartment: user.hrDepartment || '',
    companyAddress: user.companyAddress || '',
    industryType: user.industryType || '',
    isFirstLogin: user.isFirstLogin ?? true,
    isVisibleToEmployees: user.isVisibleToEmployees ?? false,
    adminPreferences: user.adminPreferences || undefined,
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
            companyId = '',
            hiredCompanyId = '',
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
            companyId: companyId.trim(),
            hiredCompanyId: hiredCompanyId.trim(),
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
            companyId: normalizedFields.companyId || normalizedFields.organization,
            hiredCompanyId: normalizedFields.hiredCompanyId,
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

const generateResetCode = () => String(Math.floor(100000 + Math.random() * 900000));

const buildPasswordResetEmail = ({ name, resetCode }) => `
    <div style="margin:0;padding:32px;background:#020617;font-family:Arial,sans-serif;color:#e2e8f0;">
        <div style="max-width:560px;margin:0 auto;background:#0f172a;border:1px solid #1e293b;border-radius:24px;padding:32px;">
            <p style="margin:0 0 12px;font-size:12px;letter-spacing:0.24em;text-transform:uppercase;color:#14b8a6;font-weight:700;">
                Skill Nest Recovery
            </p>
            <h1 style="margin:0 0 16px;font-size:28px;line-height:1.2;color:#f8fafc;">
                Reset your password
            </h1>
            <p style="margin:0 0 16px;font-size:15px;line-height:1.7;color:#cbd5e1;">
                Hi ${name || 'there'}, we received a request to reset your Skill Nest password. Use this verification code. It stays valid for 10 minutes.
            </p>
            <div style="margin:24px 0;padding:18px;border-radius:12px;background:#0b1220;border:1px solid #1e293b;text-align:center;">
                <p style="margin:0 0 8px;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:#94a3b8;">Verification Code</p>
                <p style="margin:0;font-size:34px;letter-spacing:0.22em;font-weight:800;color:#5eead4;">${resetCode}</p>
            </div>
            <p style="margin:0;font-size:14px;line-height:1.7;color:#94a3b8;">
                Enter this code in the Reset Password screen to verify your identity and set a new password.
            </p>
        </div>
    </div>
`;

const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) return res.status(400).json({ message: 'Email is required' });

        const normalizedEmail = email.toLowerCase().trim();
        const user = await User.findOne({ email: normalizedEmail });
        if (!user) {
            return res.status(404).json({ message: 'No account found with that email' });
        }

        const resetCode = generateResetCode();
        user.resetPasswordCode = crypto.createHash('sha256').update(resetCode).digest('hex');
        user.resetPasswordCodeExpires = Date.now() + 10 * 60 * 1000;
        user.resetPasswordCodeVerified = false;

        await user.save();

        try {
            await sendEmail({
                to: user.email,
                subject: 'Skill Nest Password Reset Verification Code',
                html: buildPasswordResetEmail({
                    name: user.name,
                    resetCode,
                }),
            });
            return res.status(200).json({
                message: 'Verification code sent to your email',
            });
        } catch (error) {
            const isProduction = String(process.env.NODE_ENV || '').toLowerCase() === 'production';
            if (isProduction) {
                user.resetPasswordCode = undefined;
                user.resetPasswordCodeExpires = undefined;
                user.resetPasswordCodeVerified = false;
                await user.save();
                throw error;
            }

            console.error('Password reset email delivery failed in non-production mode:', error.message);
            return res.status(200).json({
                message: 'Mail delivery failed in development mode. Use this code.',
                devResetCode: resetCode,
            });
        }
    } catch (error) {
        res.status(500).json({
            message: error.message.startsWith('Mail config error:')
                ? error.message
                : `Failed to send password reset email: ${error.message}`,
        });
    }
};

const verifyResetCode = async (req, res) => {
    try {
        const { email, code } = req.body;
        if (!email || !code) {
            return res.status(400).json({ message: 'Email and verification code are required' });
        }

        const hashedCode = crypto.createHash('sha256').update(String(code).trim()).digest('hex');
        const user = await User.findOne({
            email: String(email).toLowerCase().trim(),
            resetPasswordCode: hashedCode,
            resetPasswordCodeExpires: { $gt: Date.now() },
        });

        if (!user) {
            return res.status(400).json({ message: 'Invalid or expired verification code' });
        }

        user.resetPasswordCodeVerified = true;
        await user.save();

        return res.status(200).json({ message: 'Verification successful' });
    } catch (error) {
        return res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const resetPassword = async (req, res) => {
    try {
        const { email, code, password } = req.body;
        if (!email || !code || !password) {
            return res.status(400).json({ message: 'Email, verification code, and password are required' });
        }
        if (String(password).length < 6) {
            return res.status(400).json({ message: 'Password must be at least 6 characters' });
        }

        const hashedCode = crypto.createHash('sha256').update(String(code).trim()).digest('hex');
        const user = await User.findOne({
            email: String(email).toLowerCase().trim(),
            resetPasswordCode: hashedCode,
            resetPasswordCodeExpires: { $gt: Date.now() },
        });

        if (!user) {
            return res.status(400).json({ message: 'Invalid or expired verification code' });
        }

        if (!user.resetPasswordCodeVerified) {
            return res.status(400).json({ message: 'Please verify the code before resetting password' });
        }

        user.password = await bcrypt.hash(password, 10);
        user.resetPasswordCode = undefined;
        user.resetPasswordCodeExpires = undefined;
        user.resetPasswordCodeVerified = false;

        await user.save();

        res.status(200).json({ message: 'Password reset successful' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const testMail = async (req, res) => {
    try {
        const transporterInfo = await verifyEmailTransporter();
        const testRecipient = String(req.query.to || process.env.RESEND_TEST_TO || '').trim();

        if (!testRecipient) {
            return res.status(400).json({ message: 'Mail config error: Provide ?to=you@example.com or set RESEND_TEST_TO' });
        }

        await sendEmail({
            to: testRecipient,
            subject: 'Skill Nest Mail Delivery Test',
            html: `
                <div style="font-family:Arial,sans-serif;padding:24px;background:#f8fafc;color:#0f172a;">
                    <h2 style="margin-top:0;">Mail delivery verified</h2>
                    <p>This test email confirms that the Skill Nest password recovery mailer is configured correctly.</p>
                </div>
            `,
        });

        return res.status(200).json({
            message: `Mail sent to ${testRecipient} via ${transporterInfo.provider}`,
        });
    } catch (error) {
        return res.status(500).json({
            message: error.message.startsWith('Mail config error:')
                ? error.message
                : `Mail delivery failed: ${error.message}`,
        });
    }
};

const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({ message: 'Current password and new password are required' });
        }

        if (String(newPassword).length < 6) {
            return res.status(400).json({ message: 'New password must be at least 6 characters' });
        }

        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const passwordMatches = await bcrypt.compare(currentPassword, user.password);
        if (!passwordMatches) {
            return res.status(401).json({ message: 'Invalid current password' });
        }

        user.password = await bcrypt.hash(newPassword, 10);
        await user.save();

        res.status(200).json({ message: 'Password changed successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

module.exports = {
    registerUser,
    loginUser,
    logoutUser,
    getCurrentUser,
    forgotPassword,
    verifyResetCode,
    resetPassword,
    testMail,
    changePassword,
};
