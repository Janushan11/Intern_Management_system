const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },
        password: {
            type: String,
            required: true,
        },
        role: {
            type: String,
            required: true,
            trim: true,
            lowercase: true,
            // Removed enum to support dynamic custom roles
        },
        roleId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Role',
            default: null,
        },
        isActive: {
            type: Boolean,
            default: true,
        },
        phone: {
            type: String,
            trim: true,
            default: '',
        },
        profilePicture: {
            type: String,
            trim: true,
            default: '',
        },
        location: {
            type: String,
            trim: true,
            default: '',
        },
        yearOrSemester: {
            type: String,
            trim: true,
            default: '',
        },
        headline: {
            type: String,
            trim: true,
            default: '',
        },
        university: {
            type: String,
            trim: true,
            default: '',
        },
        degreeField: {
            type: String,
            trim: true,
            default: '',
        },
        academicYear: {
            type: String,
            trim: true,
            default: '',
        },
        skills: {
            type: [String],
            default: [],
        },
        technicalSkills: {
            type: [String],
            default: [],
        },
        softSkills: {
            type: [String],
            default: [],
        },
        tools: {
            type: [String],
            default: [],
        },
        cvFileName: {
            type: String,
            trim: true,
            default: '',
        },
        cvPath: {
            type: String,
            trim: true,
            default: '',
        },
        connectionStatus: {
            type: String,
            enum: ['none', 'pending', 'accepted', 'declined'],
            default: 'none',
        },
        companyId: {
            type: String,
            trim: true,
            default: '',
        },
        hiredCompanyId: {
            type: String,
            trim: true,
            default: '',
        },
        supervisorId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null,
        },
        supervisorEmail: {
            type: String,
            trim: true,
            default: '',
        },
        bio: {
            type: String,
            trim: true,
            default: '',
        },
        careerObjective: {
            type: String,
            trim: true,
            default: '',
        },
        internshipInterests: {
            type: String,
            trim: true,
            default: '',
        },
        socialLinks: {
            linkedin: {
                type: String,
                trim: true,
                default: '',
            },
            github: {
                type: String,
                trim: true,
                default: '',
            },
            portfolio: {
                type: String,
                trim: true,
                default: '',
            },
        },
        education: {
            type: [
                new mongoose.Schema(
                    {
                        universityName: { type: String, trim: true, default: '' },
                        degree: { type: String, trim: true, default: '' },
                        department: { type: String, trim: true, default: '' },
                        startYear: { type: String, trim: true, default: '' },
                        endYear: { type: String, trim: true, default: '' },
                        gpa: { type: String, trim: true, default: '' },
                    },
                    { _id: false },
                ),
            ],
            default: [],
        },
        projects: {
            type: [
                new mongoose.Schema(
                    {
                        title: { type: String, trim: true, default: '' },
                        description: { type: String, trim: true, default: '' },
                        technologies: { type: [String], default: [] },
                        experience: { type: String, trim: true, default: '' },
                    },
                    { _id: false },
                ),
            ],
            default: [],
        },
        certificates: {
            type: [
                new mongoose.Schema(
                    {
                        name: { type: String, trim: true, default: '' },
                        url: { type: String, trim: true, default: '' },
                    },
                    { _id: false },
                ),
            ],
            default: [],
        },
        supportingDocuments: {
            type: [
                new mongoose.Schema(
                    {
                        name: { type: String, trim: true, default: '' },
                        url: { type: String, trim: true, default: '' },
                    },
                    { _id: false },
                ),
            ],
            default: [],
        },
        organization: {
            type: String,
            trim: true,
            default: '',
        },
        jobTitle: {
            type: String,
            trim: true,
            default: '',
        },
        department: {
            type: String,
            trim: true,
            default: '',
        },
        employeeId: {
            type: String,
            trim: true,
            default: '',
        },
        areaOfSupervision: {
            type: String,
            trim: true,
            default: '',
        },
        workLocation: {
            type: String,
            trim: true,
            default: '',
        },
        hrDepartment: {
            type: String,
            trim: true,
            default: '',
        },
        companyAddress: {
            type: String,
            trim: true,
            default: '',
        },
        industryType: {
            type: String,
            trim: true,
            default: '',
        },
        isFirstLogin: {
            type: Boolean,
            default: true,
        },
        isVisibleToEmployees: {
            type: Boolean,
            default: false,
        },
        adminPreferences: {
            theme: {
                type: String,
                enum: ['light', 'dark', 'system'],
                default: 'light',
            },
            language: {
                type: String,
                enum: ['en', 'ta', 'si'],
                default: 'en',
            },
            dashboardCards: {
                type: [
                    new mongoose.Schema(
                        {
                            id: { type: String, trim: true, required: true },
                            visible: { type: Boolean, default: true },
                        },
                        { _id: false },
                    ),
                ],
                default: [
                    { id: 'summary', visible: true },
                    { id: 'pendingApprovals', visible: true },
                    { id: 'alerts', visible: true },
                    { id: 'rejected', visible: true },
                ],
            },
            dashboardOrder: {
                type: [String],
                default: ['summary', 'pendingApprovals', 'alerts', 'rejected'],
            },
        },
        resetPasswordCode: String,
        resetPasswordCodeExpires: Date,
        resetPasswordCodeVerified: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
    },
);

module.exports = mongoose.model('User', userSchema);
