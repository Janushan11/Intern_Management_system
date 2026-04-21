const Role = require('../models/Role');

const seedRoles = async () => {
    try {
        const roles = [
            {
                name: 'admin',
                description: 'Full system access and management',
                isSystem: true,
                permissions: [
                    'manage_users', 'manage_internships', 'approve_internships',
                    'manage_blogs', 'view_logs', 'manage_roles', 'submit_feedback',
                    'view_internships', 'apply_internships', 'submit_assessment', 'manage_cv'
                ]
            },
            {
                name: 'hr',
                description: 'Manage internship posts and applicants',
                isSystem: true,
                permissions: [
                    'manage_internships', 'submit_feedback', 'view_internships', 
                    'manage_cv', 'view_logs'
                ]
            },
            {
                name: 'supervisor',
                description: 'Oversee intern progress and evaluations',
                isSystem: true,
                permissions: [
                    'submit_feedback', 'view_internships', 'manage_cv'
                ]
            },
            {
                name: 'intern',
                description: 'Browse and apply for internships',
                isSystem: true,
                permissions: [
                    'view_internships', 'apply_internships', 'submit_assessment', 
                    'submit_feedback', 'manage_cv'
                ]
            }
        ];

        for (const roleData of roles) {
            const existing = await Role.findOne({ name: roleData.name });
            if (!existing) {
                await Role.create(roleData);
                console.log(`Seeded system role: ${roleData.name}`);
            } else if (existing.isSystem) {
                // Update system roles to ensure they have all permissions if they already exist
                existing.permissions = Array.from(new Set([...existing.permissions, ...roleData.permissions]));
                await existing.save();
            }
        }
    } catch (error) {
        console.error('Error seeding roles:', error.message);
    }
};

module.exports = seedRoles;
