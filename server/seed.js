const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const users = [
    {
        name: 'System Admin',
        email: 'admin@skillnest.com',
        password: 'admin123',
        role: 'admin',
        university: 'Skill Nest Admin',
        phone: '000-000-0000',
        studentId: 'ADMIN-001'
    },
    {
        name: 'Test Intern',
        email: 'intern@skillnest.com',
        password: 'intern123',
        role: 'intern',
        university: 'Default University',
        phone: '111-111-1111',
        studentId: 'INTERN-001'
    }
];

const seedDB = async () => {
    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGODB_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('MongoDB connected.');

        for (const u of users) {
            console.log(`Checking for user: ${u.email}`);
            const exists = await User.findOne({ email: u.email });
            if (!exists) {
                const newUser = await User.create(u);
                console.log(`Successfully created user: ${newUser.email} with role ${newUser.role}`);
            } else {
                console.log(`User ${u.email} already exists. Updating role to ${u.role}...`);
                exists.role = u.role;
                await exists.save();
                console.log(`Updated role for ${u.email}`);
            }
        }

        console.log('Seeding process finished.');
    } catch (err) {
        console.error('Seeding ERROR:', err);
        process.exit(1);
    } finally {
        await mongoose.connection.close();
        console.log('Database connection closed.');
    }
};

seedDB();
