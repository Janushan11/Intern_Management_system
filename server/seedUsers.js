const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const sampleUsers = [
    {
        name: 'Intern User',
        email: 'intern@gmail.com',
        password: '123456',
        role: 'intern',
    },
    {
        name: 'Admin User',
        email: 'admin@gmail.com',
        password: '123456',
        role: 'admin',
    },
];

const seedUsers = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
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
