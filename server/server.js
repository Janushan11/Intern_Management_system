const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const dotenv = require('dotenv');
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const hrRoutes = require('./routes/hrRoutes');
const supervisorRoutes = require('./routes/supervisorRoutes');
const internshipRoutes = require('./routes/internshipRoutes');
const applicationRoutes = require('./routes/applicationRoutes');
const feedbackRoutes = require('./routes/feedbackRoutes');
const blogRoutes = require('./routes/blogRoutes');
const profileRoutes = require('./routes/profileRoutes');
const assessmentRoutes = require('./routes/assessmentRoutes');
const roleRoutes = require('./routes/roleRoutes');
const diaryRoutes = require('./routes/diaryRoutes');
const connectionRoutes = require('./routes/connectionRoutes');
const leaveRoutes = require('./routes/leaveRoutes');
const featureFlagRoutes = require('./routes/featureFlagRoutes');
const seedRoles = require('./utils/seedRoles');
const seedFeatureFlags = require('./utils/seedFeatureFlags');
const connectDB = require('./config/db');

const envCandidates = [
    path.resolve(__dirname, '.env'),
    path.resolve(__dirname, '..', '.env')
];

for (const envPath of envCandidates) {
    if (fs.existsSync(envPath)) {
        dotenv.config({ path: envPath });
        break;
    }
}

const app = express();
const PORT = process.env.PORT || 5000;

if (!process.env.MONGODB_URI) {
    throw new Error(
        'Missing MONGODB_URI. Create server/.env from server/.env.example and set MONGODB_URI.'
    );
}

if (!process.env.JWT_SECRET) {
    throw new Error(
        'Missing JWT_SECRET. Create server/.env from server/.env.example and set JWT_SECRET.'
    );
}

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/hr', hrRoutes);
app.use('/api/supervisor', supervisorRoutes);
app.use('/api/supervisors', supervisorRoutes);
app.use('/api/internships', internshipRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/blogs', blogRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/assessments', assessmentRoutes);
app.use('/api/admin/roles', roleRoutes);
app.use('/api/diary', diaryRoutes);
app.use('/api/connections', connectionRoutes);
app.use('/api/leave', leaveRoutes);
app.use('/api/feature-flags', featureFlagRoutes);

app.get('/', (req, res) => {
    res.send('Server is running');
});

app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'ok', version: 'admin-stabilized-v1' });
});

connectDB()
    .then(async () => {
        await seedRoles();
        await seedFeatureFlags();
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.error('MongoDB connection error:', error);
        process.exit(1);
    });
