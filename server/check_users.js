const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const checkUsers = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/skill-nest');
        const count = await User.countDocuments();
        const admins = await User.find({ role: 'admin' }).select('email');
        const interns = await User.find({ role: 'intern' }).select('email');
        
        console.log(`Total users: ${count}`);
        console.log(`Admins: ${admins.map(a => a.email).join(', ')}`);
        console.log(`Interns: ${interns.map(i => i.email).join(', ')}`);
        
    } catch (err) {
        console.error(err);
    } finally {
        mongoose.disconnect();
    }
};

checkUsers();
