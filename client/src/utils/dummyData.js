// Skill Nest Admin Dashboard Mock Data Suite

export const INITIAL_STATS = [
    { id: 'interns', label: 'Total Interns', value: 12482, trend: '+12%', icon: 'school', color: 'text-teal-500', bg: 'bg-teal-50' },
    { id: 'companies', label: 'Companies', value: 845, trend: '+5%', icon: 'corporate_fare', color: 'text-blue-500', bg: 'bg-blue-50' },
    { id: 'posts', label: 'Active Posts', value: 3210, trend: '-2%', icon: 'work_history', color: 'text-emerald-500', bg: 'bg-emerald-50' },
    { id: 'apps', label: 'Pending Apps', value: 1240, trend: '+18%', icon: 'send', color: 'text-orange-500', bg: 'bg-orange-50' },
    { id: 'tickets', label: 'Open Tickets', value: 42, trend: 'High Priority', icon: 'confirmation_number', color: 'text-red-500', bg: 'bg-red-50' },
    { id: 'rate', label: 'Success Rate', value: '94%', trend: 'Sector Best', icon: 'stars', color: 'text-indigo-500', bg: 'bg-indigo-50' },
];

export const CHART_DATA = {
    monthly: [
        { label: 'JAN', value: 40 }, { label: 'FEB', value: 55 }, { label: 'MAR', value: 75 },
        { label: 'APR', value: 60 }, { label: 'MAY', value: 45 }, { label: 'JUN', value: 80 },
        { label: 'JUL', value: 95 }, { label: 'AUG', value: 70 }, { label: 'SEP', value: 50 },
        { label: 'OCT', value: 85 }
    ],
    yearly: [
        { label: '2020', value: 300 }, { label: '2021', value: 450 }, { label: '2022', value: 720 },
        { label: '2023', value: 980 }, { label: '2024', value: 1240 }
    ]
};

export const SECTOR_DATA = [
    { label: 'Cloud', val: '48%', color: 'bg-teal-500', dash: '65, 100' },
    { label: 'Web', val: '22%', color: 'bg-blue-500', dash: '30, 100' },
    { label: 'AI/ML', val: '20%', color: 'bg-indigo-500', dash: '20, 100' },
    { label: 'Design', val: '10%', color: 'bg-slate-300', dash: '10, 100' }
];

export const INITIAL_PENDING_APPROVALS = [
    { id: 'PA-001', company: 'Google Inc.', title: 'UX Design Summer Intern', date: 'Oct 24, 2023', deadline: 'Nov 15, 2023', status: 'Pending', logo: 'https://logo.clearbit.com/google.com' },
    { id: 'PA-002', company: 'Meta Platforms', title: 'AI/ML Engineering Trainee', date: 'Oct 25, 2023', deadline: 'Dec 01, 2023', status: 'Pending', logo: 'https://logo.clearbit.com/meta.com' },
    { id: 'PA-003', company: 'Airbnb', title: 'Digital Marketing Intern', date: 'Oct 26, 2023', deadline: 'Nov 10, 2023', status: 'Pending', logo: 'https://logo.clearbit.com/airbnb.com' }
];

export const INITIAL_ISSUES = [
    { id: 'ISS-001', type: 'Fraudulent Listing', detail: 'Google Inc. (Reported by 3 Users)', status: 'unresolved', time: '12m ago' },
    { id: 'ISS-002', type: 'Fake Profile', detail: 'Unknown LLC (Shadow IP detected)', status: 'unresolved', time: '45m ago' },
    { id: 'ISS-003', type: 'Policy Violation', detail: 'Repeated internship reposting', status: 'in-progress', time: '2h ago' }
];

export const INITIAL_NOTIFICATIONS = [
    { id: 'NT-8041', title: 'New Internship Approval Needed', desc: 'Google Cloud submitted "Cloud Architect Intern" for review.', time: 'Just now', priority: 'High', category: 'Approval', icon: 'verified_user', unread: true },
    { id: 'NT-8042', title: 'System Security Alert', desc: 'Multiple failed login attempts detected from IP: 192.168.1.108.', time: '15 mins ago', priority: 'Critical', category: 'Security', icon: 'gpp_maybe', unread: true },
    { id: 'NT-8043', title: 'Application Threshold Reached', desc: 'Internship "UI/UX Designer" at Figma has reached 100+ applicants.', time: '2 hours ago', priority: 'Medium', category: 'Update', icon: 'trending_up', unread: false }
];

export const INITIAL_USERS = [
    { id: '#SN-9482', name: 'John Smith', email: 'john.smith@techuniv.edu', role: 'Intern', org: 'Tech University', registered: 'Oct 12, 2023', status: 'Active', avatar: 'https://i.pravatar.cc/150?u=john' },
    { id: '#SN-9483', name: 'Global Logix Inc.', email: 'hr@globallogix.com', role: 'Company', org: 'Corporate HQ', registered: 'Nov 05, 2023', status: 'Active', avatar: 'https://i.pravatar.cc/150?u=logix' }
];

export const ADMIN_PROFILE = {
    name: 'Janushan Shan',
    email: 'admin@skillnest.v1',
    designation: 'Principal Operations Admin',
    phone: '+94 77 123 4567',
    bio: 'Administrative bio and system notes...',
    lastLogin: '2026-03-21 09:30 AM'
};
