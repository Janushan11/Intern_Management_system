// Script to fix resolveInternCompanyId to find LATEST accepted application
const { MongoClient } = require('mongodb');

async function fixResolveCompany() {
    const client = new MongoClient('mongodb://localhost:27017');
    
    try {
        await client.connect();
        console.log('Connected to MongoDB');
        
        const db = client.db('skill-nest');
        const users = db.collection('users');
        const applications = db.collection('internshipapplications');
        
        // Find an intern to test with
        const intern = await users.findOne({ role: 'intern' });
        console.log(`\nTesting with intern: ${intern.name} (${intern.email})`);
        console.log(`Current hiredCompanyId: ${intern.hiredCompanyId || 'NOT SET'}`);
        
        // Find ALL their accepted applications, sorted by date
        const allApplications = await applications.find({
            internId: intern._id,
            status: { $in: ['accepted', 'hired'] }
        }).sort({ respondedAt: -1, updatedAt: -1, createdAt: -1 }).toArray();
        
        console.log(`\nFound ${allApplications.length} accepted applications:`);
        allApplications.forEach((app, index) => {
            console.log(`\nApplication ${index + 1}:`);
            console.log(`  Company: ${app.companyName}`);
            console.log(`  Status: ${app.status}`);
            console.log(`  Responded At: ${app.respondedAt}`);
            console.log(`  Created At: ${app.createdAt}`);
            console.log(`  Internship ID: ${app.internshipId}`);
        });
        
        // Find the LATEST application (should be WSO2 if that's newest)
        const latestApplication = allApplications[0];
        if (latestApplication) {
            console.log(`\n🎯 LATEST Application: ${latestApplication.companyName} (${latestApplication.respondedAt})`);
            
            // Update intern's hiredCompanyId to the LATEST application
            const updateResult = await users.updateOne(
                { _id: intern._id },
                { $set: { hiredCompanyId: latestApplication.companyName } }
            );
            console.log(`✅ Updated intern's hiredCompanyId to: ${latestApplication.companyName}`);
        }
        
    } catch (error) {
        console.error('Error:', error);
    } finally {
        await client.close();
    }
}

fixResolveCompany();
