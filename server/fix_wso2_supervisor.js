// Fix WSO2 supervisor visibility
const { MongoClient } = require('mongodb');

async function fixWSO2Supervisor() {
    const client = new MongoClient('mongodb://localhost:27017');
    
    try {
        await client.connect();
        console.log('Connected to MongoDB');
        
        const db = client.db('skill-nest');
        const users = db.collection('users');
        
        // Fix the WSO2 supervisor
        const result = await users.updateOne(
            { email: 'wso2@gmail.com' },
            {
                $set: {
                    isVisibleToEmployees: true,
                    isActive: true
                }
            }
        );
        
        console.log(`✅ Updated WSO2 supervisor: ${result.modifiedCount} document modified`);
        
        // Verify the fix
        const supervisor = await users.findOne({ email: 'wso2@gmail.com' });
        console.log('\nUpdated supervisor details:');
        console.log(`  Name: ${supervisor.name}`);
        console.log(`  Email: ${supervisor.email}`);
        console.log(`  CompanyId: ${supervisor.companyId}`);
        console.log(`  Organization: ${supervisor.organization}`);
        console.log(`  IsActive: ${supervisor.isActive}`);
        console.log(`  IsVisibleToEmployees: ${supervisor.isVisibleToEmployees}`);
        
    } catch (error) {
        console.error('Error:', error);
    } finally {
        await client.close();
    }
}

fixWSO2Supervisor();
