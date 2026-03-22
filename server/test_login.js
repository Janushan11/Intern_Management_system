const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

async function test() {
    await mongoose.connect(process.env.MONGODB_URI);
    const admin = await User.findOne({ email: 'admin@skillnest.com' });
    if (!admin) {
        console.log('Admin not found');
        process.exit(1);
    }
    const match = await bcrypt.compare('admin123', admin.password);
    console.log('Admin password match:', match);
    
    const intern = await User.findOne({ email: 'intern@skillnest.com' });
    const iMatch = await bcrypt.compare('intern123', intern.password);
    console.log('Intern password match:', iMatch);
    
    mongoose.disconnect();
}
test();
