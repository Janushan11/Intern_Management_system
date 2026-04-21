// Debug WSO2 supervisor issue
const { MongoClient } = require('mongodb');

async function debugWSO2() {
    const client = new MongoClient('mongodb://localhost:27017');
    
    try {
        await client.connect();
        console.log('Connected to MongoDB');
        
        const db = client.db('skill-nest');
        const users = db.collection('users');
        
        console.log('\n=== CHECKING WSO2 SUPERVISORS ===');
        
        // Find supervisors that should match WSO2
        const supervisors = await users.find({ role: 'supervisor' }).toArray();
        
        console.log(`Found ${supervisors.length} total supervisors:`);
        
        let wso2Count = 0;
        supervisors.forEach(supervisor => {
            const hasWSO2 = 
                (supervisor.companyId && supervisor.companyId.toLowerCase().includes('wso2')) ||
                (supervisor.organization && supervisor.organization.toLowerCase().includes('wso2')) ||
                (supervisor.companyName && supervisor.companyName.toLowerCase().includes('wso2'));
            
            if (hasWSO2) {
                wso2Count++;
                console.log(`✅ ${supervisor.name} (${supervisor.email})`);
                console.log(`   companyId: ${supervisor.companyId || 'MISSING'}`);
                console.log(`   organization: ${supervisor.organization || 'MISSING'}`);
                console.log(`   companyName: ${supervisor.companyName || 'MISSING'}`);
                console.log(`   isActive: ${supervisor.isActive}`);
                console.log(`   isVisibleToEmployees: ${supervisor.isVisibleToEmployees}`);
            } else {
                console.log(`❌ ${supervisor.name} (${supervisor.email}) - NO WSO2`);
                console.log(`   companyId: ${supervisor.companyId || 'MISSING'}`);
                console.log(`   organization: ${supervisor.organization || 'MISSING'}`);
                console.log(`   companyName: ${supervisor.companyName || 'MISSING'}`);
            }
        });
        
        console.log(`\n🎯 Found ${wso2Count} supervisors with WSO2 company`);
        
        // Test the exact query that backend uses
        console.log('\n=== TESTING BACKEND QUERY ===');
        const normalizedCompanyId = 'wso2';
        const safeRegex = new RegExp('^wso2$', 'i');
        
        const queryResults = await users.find({
            role: 'supervisor',
            isActive: true,
            isVisibleToEmployees: true,
            $or: [
                { companyId: { $regex: safeRegex } },
                { organization: { $regex: safeRegex } },
                { companyName: { $regex: safeRegex } },
            ],
        }).toArray();
        
        console.log(`\nBackend query found ${queryResults.length} supervisors:`);
        queryResults.forEach(supervisor => {
            console.log(`  🎯 ${supervisor.name} (${supervisor.email})`);
        });
        
    } catch (error) {
        console.error('Error:', error);
    } finally {
        await client.close();
    }
}

debugWSO2();
