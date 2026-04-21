const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const Role = require('../models/Role');
const User = require('../models/User');
const SystemLog = require('../models/SystemLog');

const verify = async () => {
    try {
        if (!process.env.MONGODB_URI) {
            console.error('No MONGODB_URI found in .env');
            process.exit(1);
        }

        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to DB');

        // 1. Check Roles
        console.log('\n--- ROLE VERIFICATION ---');
        const roles = await Role.find({});
        console.log('Roles found:', roles.length);
        roles.forEach(r => {
            console.log(`- ${r.name}: ${r.permissions.length} permissions, isSystem: ${r.isSystem}`);
        });

        const adminRole = await Role.findOne({ name: 'admin' });
        if (adminRole) {
            console.log('  Admin permissions check:', adminRole.permissions.includes('view_logs') ? 'PASSED' : 'FAILED');
        }

        // 2. Check Logs
        console.log('\n--- LOG VERIFICATION ---');
        const logs = await SystemLog.find({}).sort({ createdAt: -1 });
        console.log('Total Logs:', logs.length);
        if (logs.length > 10) {
            console.log('  FIFO Check: FAILED. Logs exceeded 10 (count: ' + logs.length + ')');
        } else if (logs.length > 0) {
            console.log('  Latest Log:', logs[0].action, 'at', logs[0].createdAt);
            console.log('  FIFO Check: PASSED', logs.length <= 10 ? '(<= 10)' : '');
        }

        // 3. User Role mapping check
        console.log('\n--- USER MAPPING VERIFICATION ---');
        const adminUser = await User.findOne({ role: 'admin' });
        if (adminUser) {
            console.log('  Admin User Mapping:', adminUser.role, adminUser.roleId ? ' (Has RoleID)' : ' (DELEGATED TO FALLBACK)');
        }

        process.exit(0);
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

verify();
