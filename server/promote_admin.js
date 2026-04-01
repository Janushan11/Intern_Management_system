const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const promoteUser = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/skill-nest');
        const user = await User.findOneAndUpdate(
            { email: 'testuser@example.com' },
            { role: 'admin' },
            { new: true }
        );
        if (user) {
            console.log(`User ${user.email} promoted to admin.`);
        } else {
            console.log('User not found.');
        }
    } catch (err) {
        console.error(err);
    } finally {
        mongoose.disconnect();
    }
};

promoteUser();
