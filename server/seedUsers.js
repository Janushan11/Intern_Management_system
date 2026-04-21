const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');

dotenv.config();

const sampleUsers = [
    {
        name: 'Admin User',
        email: 'admin@gmail.com',
        password: '123456',
        role: 'admin',
        organization: 'Skill Nest',
        jobTitle: 'Platform Administrator',
    },
    {
        name: 'HR User',
        email: 'hr@gmail.com',
        password: '123456',
        role: 'hr',
        organization: 'Skill Nest Hiring Team',
        jobTitle: 'Talent Acquisition Lead',
        hrDepartment: 'People Operations',
        employeeId: 'HR-2044',
        companyAddress: 'No. 12, Galle Road, Colombo',
        industryType: 'Information Technology',
    },
    {
        name: 'Supervisor User',
        email: 'supervisor@gmail.com',
        password: '123456',
        role: 'supervisor',
        organization: 'Skill Nest Delivery Team',
        jobTitle: 'Internship Supervisor',
    },
    {
        name: 'Intern User',
        email: 'intern@gmail.com',
        password: '123456',
        role: 'intern',
        university: 'Skill Nest University',
        degreeField: 'BSc in Software Engineering',
        academicYear: '3rd Year',
        skills: ['React', 'Node.js', 'MongoDB'],
        cvFileName: 'intern-cv.pdf',
    },
];

const seedUsers = async () => {
    try {
        await connectDB();
        console.log('MongoDB connected for seeding');

        for (const sampleUser of sampleUsers) {
            const existingUser = await User.findOne({ email: sampleUser.email.toLowerCase() });

            if (existingUser) {
                console.log(`User already exists: ${sampleUser.email}`);
                continue;
            }

            const hashedPassword = await bcrypt.hash(sampleUser.password, 10);

            await User.create({
                name: sampleUser.name,
                email: sampleUser.email.toLowerCase(),
                password: hashedPassword,
                role: sampleUser.role,
                organization: sampleUser.organization || '',
                jobTitle: sampleUser.jobTitle || '',
                university: sampleUser.university || '',
                degreeField: sampleUser.degreeField || '',
                academicYear: sampleUser.academicYear || '',
                skills: sampleUser.skills || [],
                cvFileName: sampleUser.cvFileName || '',
                hrDepartment: sampleUser.hrDepartment || '',
                employeeId: sampleUser.employeeId || '',
                companyAddress: sampleUser.companyAddress || '',
                industryType: sampleUser.industryType || '',
            });

            console.log(`User created: ${sampleUser.email}`);
        }
    } catch (error) {
        console.error('Error seeding users:', error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.connection.close();
        process.exit();
    }
};

seedUsers();
