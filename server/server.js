const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

const path = require('path');

const connectDB = require('./config/db');

dotenv.config();

// Connect to Database
connectDB();

const authRoutes = require('./routes/authRoutes');
const blogRoutes = require('./routes/blogRoutes');
const feedbackRoutes = require('./routes/feedbackRoutes');
const profileRoutes = require('./routes/profileRoutes');
const internshipRoutes = require('./routes/internshipRoutes');
const contactRoutes = require('./routes/contactRoutes');
const assessmentRoutes = require('./routes/assessmentRoutes');
const applicationRoutes = require('./routes/applicationRoutes');
const connectionRoutes = require('./routes/connectionRoutes');
const diaryRoutes = require('./routes/diaryRoutes');
const leaveRoutes = require('./routes/leaveRoutes');

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/blogs', blogRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/internships', internshipRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/assessments', assessmentRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/connections', connectionRoutes);
app.use('/api/diary', diaryRoutes);
app.use('/api/leaves', leaveRoutes);

// Basic Route
app.get('/', (req, res) => {
    res.send('Skill Nest API is running...');
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
