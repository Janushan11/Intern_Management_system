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

const buildPasswordResetEmail = ({ name, resetUrl }) => `
    <div style="margin:0;padding:32px;background:#020617;font-family:Arial,sans-serif;color:#e2e8f0;">
        <div style="max-width:560px;margin:0 auto;background:#0f172a;border:1px solid #1e293b;border-radius:24px;padding:32px;">
            <p style="margin:0 0 12px;font-size:12px;letter-spacing:0.24em;text-transform:uppercase;color:#14b8a6;font-weight:700;">
                Skill Nest Recovery
            </p>
            <h1 style="margin:0 0 16px;font-size:28px;line-height:1.2;color:#f8fafc;">
                Reset your password
            </h1>
            <p style="margin:0 0 16px;font-size:15px;line-height:1.7;color:#cbd5e1;">
                Hi ${name || 'there'}, we received a request to reset your Skill Nest password. This link stays valid for 30 minutes.
            </p>
            <div style="margin:28px 0;">
                <a href="${resetUrl}" style="display:inline-block;padding:14px 22px;background:#14b8a6;color:#042f2e;text-decoration:none;border-radius:14px;font-weight:700;">
                    Reset Password
                </a>
            </div>
            <p style="margin:0 0 12px;font-size:14px;line-height:1.7;color:#94a3b8;">
                If the button does not work, copy and paste this link into your browser:
            </p>
            <p style="margin:0;font-size:13px;line-height:1.7;word-break:break-word;color:#67e8f9;">
                ${resetUrl}
            </p>
        </div>
    </div>
`;

const getPasswordResetUrl = (req, token) => {
    const clientUrl = (process.env.CLIENT_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
    return `${clientUrl}/reset-password/${token}`;
};

const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) return res.status(400).json({ message: 'Email is required' });

        const user = await User.findOne({ email: email.toLowerCase().trim() });
        if (!user) {
            return res.status(404).json({ message: 'No account found with that email' });
        }

        const resetToken = crypto.randomBytes(20).toString('hex');
        user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
        user.resetPasswordExpires = Date.now() + 30 * 60 * 1000;

        await user.save();

        const resetUrl = getPasswordResetUrl(req, resetToken);

        try {
            await sendEmail({
                to: user.email,
                subject: 'Skill Nest Password Reset',
                html: buildPasswordResetEmail({
                    name: user.name,
                    resetUrl,
                }),
            });
        } catch (error) {
            user.resetPasswordToken = undefined;
            user.resetPasswordExpires = undefined;
            await user.save();
            throw error;
        }

        res.status(200).json({
            message: 'Password reset link sent to your email',
        });
    } catch (error) {
        res.status(500).json({
            message: error.message.startsWith('Mail config error:')
                ? error.message
                : `Failed to send password reset email: ${error.message}`,
        });
    }
};

const resetPassword = async (req, res) => {
    try {
        const resetPasswordToken = crypto.createHash('sha256').update(req.params.token).digest('hex');

        const user = await User.findOne({
            resetPasswordToken,
            resetPasswordExpires: { $gt: Date.now() },
        });

        if (!user) {
            return res.status(400).json({ message: 'Invalid or expired reset token' });
        }

        user.password = await bcrypt.hash(req.body.password, 10);
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;

        await user.save();

        res.status(200).json({ message: 'Password reset successful' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const testMail = async (req, res) => {
    try {
        const resend = await verifyEmailTransporter();
        const testRecipient = String(req.query.to || process.env.RESEND_TEST_TO || '').trim();
        const fromEmail = process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev';

        if (!testRecipient) {
            return res.status(400).json({ message: 'Mail config error: Provide ?to=you@example.com or set RESEND_TEST_TO' });
        }

        const response = await resend.emails.send({
            from: `Skill Nest Support <${fromEmail}>`,
            to: testRecipient,
            subject: 'Skill Nest Resend Test',
            html: `
                <div style="font-family:Arial,sans-serif;padding:24px;background:#f8fafc;color:#0f172a;">
                    <h2 style="margin-top:0;">Resend delivery verified</h2>
                    <p>This test email confirms that the Skill Nest password recovery mailer is configured correctly.</p>
                </div>
            `,
        });

        if (response?.error) {
            throw new Error(response.error.message || 'Resend test email failed');
        }

        return res.status(200).json({
            message: `Resend mail sent to ${testRecipient}`,
        });
    } catch (error) {
        return res.status(500).json({
            message: error.message.startsWith('Mail config error:')
                ? error.message
                : `Resend delivery failed: ${error.message}`,
        });
    }
};

module.exports = {
    registerUser,
    loginUser,
    logoutUser,
    getCurrentUser,
    forgotPassword,
    resetPassword,
    testMail,
};
