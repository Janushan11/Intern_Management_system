// Check what's actually in the database
const { MongoClient } = require('mongodb');

async function checkData() {
    const client = new MongoClient('mongodb://localhost:27017');
    
    try {
        await client.connect();
        console.log('Connected to MongoDB');
        
        const db = client.db('skill-nest');
        const users = db.collection('users');
        const applications = db.collection('internshipapplications');
        
        // Find ALL interns
        console.log('\n=== ALL INTERNS ===');
        const interns = await users.find({ role: 'intern' }).toArray();
        console.log(`Found ${interns.length} interns:`);
        
        for (const intern of interns) {
            console.log(`\n${intern.name} (${intern.email})`);
            console.log(`  Current hiredCompanyId: ${intern.hiredCompanyId || 'NOT SET'}`);
        }
        
        // Find ALL applications for this intern
        console.log('\n=== ALL APPLICATIONS ===');
        const allApplications = await applications.find({}).toArray();
        console.log(`Found ${allApplications.length} total applications:`);
        
        // Group by intern
        const appsByIntern = {};
        allApplications.forEach(app => {
            const internId = app.internId?.toString();
            if (!appsByIntern[internId]) {
                appsByIntern[internId] = [];
            }
            appsByIntern[internId].push(app);
        });
        
        // Show applications for each intern
        for (const intern of interns) {
            const internId = intern._id.toString();
            const internApps = appsByIntern[internId] || [];
            
            console.log(`\n--- ${intern.name} Applications ---`);
            internApps.forEach((app, index) => {
                console.log(`App ${index + 1}: ${app.companyName} | Status: ${app.status} | Date: ${app.respondedAt || app.createdAt}`);
            });
        }
        
    } catch (error) {
        console.error('Error:', error);
    } finally {
        await client.close();
    }
}

checkData();
