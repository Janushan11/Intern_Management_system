const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');

dotenv.config();

const DEFAULT_PASSWORD = '123456';

const DEFAULT_USERS = [
    {
        name: 'Admin User',
        email: 'admin@gmail.com',
        role: 'admin',
        isActive: true,
    },
    {
        name: 'Intern User',
        email: 'intern@gmail.com',
        role: 'intern',
        isActive: true,
    },
    {
        name: 'Supervisor User',
        email: 'supervisor@gmail.com',
        role: 'supervisor',
        isActive: true,
    },
    {
        name: 'HR User',
        email: 'hr@gmail.com',
        role: 'hr',
        isActive: true,
    },
];

const createDefaultUserIfMissing = async (user) => {
    const normalizedEmail = user.email.toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
        console.log(`User already exists: ${normalizedEmail}`);
        return;
    }

    const hashedPassword = await bcrypt.hash(DEFAULT_PASSWORD, 10);

    await User.create({
        name: user.name,
        email: normalizedEmail,
        password: hashedPassword,
        role: user.role,
        isActive: user.isActive,
    });

    console.log(`User created: ${normalizedEmail}`);
};

const seedDefaultUsers = async () => {
    try {
        await connectDB();
        console.log('MongoDB connected for default user seeding');

        for (const user of DEFAULT_USERS) {
            await createDefaultUserIfMissing(user);
        }

        console.log('Default user seed completed');
    } catch (error) {
        console.error('Default user seed failed:', error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.connection.close();
        process.exit();
    }
};

seedDefaultUsers();
