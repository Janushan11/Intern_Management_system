const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, 'Name is required'],
            trim: true,
        },
        email: {
            type: String,
            required: [true, 'Email is required'],
            unique: true,
            lowercase: true,
            trim: true,
        },
        password: {
            type: String,
            required: [true, 'Password is required'],
            minlength: 6,
        },
        role: {
            type: String,
            enum: ['intern', 'supervisor', 'admin'],
            default: 'intern',
        },
        university: {
            type: String,
            default: '',
        },
        phone: {
            type: String,
            default: '',
        },
        studentId: {
            type: String,
            default: '',
        },
        // Supervisor-specific fields
        company: {
            type: String,
            default: '',
        },
        employeeId: {
            type: String,
            default: '',
        },
        jobTitle: {
            type: String,
            default: '',
        },
        bio: {
            type: String,
            default: '',
        },
        skills: {
            type: [String],
            default: [],
        },
        socialLinks: {
            github: { type: String, default: '' },
            linkedin: { type: String, default: '' },
            twitter: { type: String, default: '' },
        },
        cvPath: {
            type: String,
            default: '',
        },
        profilePicture: {
            type: String,
            default: '',
        },
        connectionStatus: {
            type: String,
            enum: ['none', 'pending', 'accepted', 'declined'],
            default: 'none',
        },
    },
    { timestamps: true }
);

// Hash password before saving
userSchema.pre('save', async function () {
    if (!this.isModified('password')) return;
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// Compare entered password with stored hash
userSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
