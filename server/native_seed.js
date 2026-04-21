const { MongoClient } = require('mongodb');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

dotenv.config();

const uri = process.env.MONGODB_URI;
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

async function seed() {
    const client = new MongoClient(uri);
    try {
        await client.connect();
        const db = client.db(); // Uses the DB name from URI
        const collection = db.collection('users');

        for (const u of users) {
            const exists = await collection.findOne({ email: u.email });
            if (!exists) {
                const salt = await bcrypt.genSalt(10);
                const hashedPassword = await bcrypt.hash(u.password, salt);
                const newUser = { ...u, password: hashedPassword, createdAt: new Date(), updatedAt: new Date() };
                await collection.insertOne(newUser);
                console.log(`Created user: ${u.email} (${u.role})`);
            } else {
                const salt = await bcrypt.genSalt(10);
                const hashedPassword = await bcrypt.hash(u.password, salt);
                await collection.updateOne({ email: u.email }, { $set: { role: u.role, password: hashedPassword, updatedAt: new Date() } });
                console.log(`Updated user: ${u.email} (${u.role})`);
            }
        }
        console.log('Seeding DONE.');
    } catch (err) {
        console.error('Seeding FAILED:', err);
    } finally {
        await client.close();
    }
}

seed();
