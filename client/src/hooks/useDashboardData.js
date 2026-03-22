import { useState } from 'react';

export const useDashboardData = () => {
    const [stats, setStats] = useState([
        { label: 'System Interns', value: '1,240', trend: '+12%', icon: 'school' },
        { label: 'Live Hubs', value: '42', trend: '+4%', icon: 'domain' },
        { label: 'Daily Diary Logs', value: '890', trend: '+18%', icon: 'article' },
        { label: 'Active Supervisors', value: '156', trend: '+8%', icon: 'badge' },
        { label: 'Skill Assessments', value: '45', trend: '-2%', icon: 'quiz' },
        { label: 'System Uptime', value: '99.9%', trend: 'Nominal', icon: 'settings' },
    ]);

    const [users, setUsers] = useState([
        { id: 1, name: 'Janushan S.', email: 'jan@example.com', role: 'Admin', org: 'Skill Nest Core', status: 'Active', avatar: 'https://i.pravatar.cc/150?u=1', registered: 'Mar 15, 2026' },
        { id: 2, name: 'John Doe', email: 'john@example.com', role: 'Intern', org: 'Stanford University', status: 'Active', avatar: 'https://i.pravatar.cc/150?u=2', registered: 'Mar 16, 2026' },
        { id: 3, name: 'Jane Smith', email: 'jane@example.com', role: 'Company', org: 'Google DeepMind', status: 'Pending', avatar: 'https://i.pravatar.cc/150?u=3', registered: 'Mar 17, 2026' },
    ]);

    const [pendingApprovals, setPendingApprovals] = useState([
        { id: 101, title: 'AI Engineering Intern', company: 'Google', date: 'Oct 24, 2023', logo: 'https://logo.clearbit.com/google.com' },
        { id: 102, title: 'Product Design Associate', company: 'Figma', date: 'Oct 23, 2023', logo: 'https://logo.clearbit.com/figma.com' },
    ]);

    const [issues, setIssues] = useState([
        { id: 'I1', type: 'Security Alert', detail: 'Unauthorized access attempt detected in Sector 7.', time: '10 min ago', status: 'unresolved' },
        { id: 'I2', type: 'Database Latency', detail: 'High query response time in registry module.', time: '1 hour ago', status: 'in-progress' },
    ]);

    const deleteUser = (id) => setUsers(users.filter(u => u.id !== id));
    const approvePost = (id) => setPendingApprovals(pendingApprovals.filter(p => p.id !== id));
    const rejectPost = (id) => setPendingApprovals(pendingApprovals.filter(p => p.id !== id));
    const updateIssueStatus = (id, status) => setIssues(issues.map(i => i.id === id ? { ...i, status } : i));
    const deleteIssue = (id) => setIssues(issues.filter(i => i.id !== id));

    return {
        stats,
        users,
        pendingApprovals,
        issues,
        actions: {
            deleteUser,
            approvePost,
            rejectPost,
            updateIssueStatus,
            deleteIssue
        }
    };
};
