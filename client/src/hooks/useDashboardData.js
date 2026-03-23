import { useState, useEffect } from 'react';
import * as InitialData from '../utils/dummyData';

export const useDashboardData = () => {
    // Helper to get from local storage or fallback to initial
    const getStoredData = (key, initial) => {
        const stored = localStorage.getItem(`skill_nest_admin_${key}`);
        return stored ? JSON.parse(stored) : initial;
    };

    // Initialize state
    const [stats, setStats] = useState(() => getStoredData('stats', InitialData.INITIAL_STATS));
    const [pendingApprovals, setPendingApprovals] = useState(() => getStoredData('pending', InitialData.INITIAL_PENDING_APPROVALS));
    const [issues, setIssues] = useState(() => getStoredData('issues', InitialData.INITIAL_ISSUES));
    const [notifications, setNotifications] = useState(() => getStoredData('notifications', InitialData.INITIAL_NOTIFICATIONS));
    const [users, setUsers] = useState(() => getStoredData('users', InitialData.INITIAL_USERS));
    const [profile, setProfile] = useState(() => getStoredData('profile', InitialData.ADMIN_PROFILE));

    // Sync to local storage on change
    useEffect(() => {
        localStorage.setItem('skill_nest_admin_stats', JSON.stringify(stats));
        localStorage.setItem('skill_nest_admin_pending', JSON.stringify(pendingApprovals));
        localStorage.setItem('skill_nest_admin_issues', JSON.stringify(issues));
        localStorage.setItem('skill_nest_admin_notifications', JSON.stringify(notifications));
        localStorage.setItem('skill_nest_admin_users', JSON.stringify(users));
        localStorage.setItem('skill_nest_admin_profile', JSON.stringify(profile));
    }, [stats, pendingApprovals, issues, notifications, users, profile]);

<<<<<<< Updated upstream
    // --- Actions ---

    // Approvals
    const approvePost = (id) => {
        setPendingApprovals(prev => prev.filter(p => p.id !== id));
        // Increment stats if applicable
        setStats(prev => prev.map(s => s.id === 'posts' ? { ...s, value: s.value + 1 } : s));
    };

    const rejectPost = (id) => {
        setPendingApprovals(prev => prev.filter(p => p.id !== id));
    };

    // Issues
    const updateIssueStatus = (id, status) => {
        setIssues(prev => prev.map(iss => iss.id === id ? { ...iss, status } : iss));
        if (status === 'resolved') {
            setStats(prev => prev.map(s => s.id === 'tickets' ? { ...s, value: Math.max(0, s.value - 1) } : s));
        }
    };

    const deleteIssue = (id) => {
        setIssues(prev => prev.filter(iss => iss.id !== id));
    };

    // Notifications
    const markAsRead = (id) => {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, unread: false } : n));
    };

    const markAllAsRead = () => {
        setNotifications(prev => prev.map(n => ({ ...n, unread: false })));
    };

    const deleteNotification = (id) => {
        setNotifications(prev => prev.filter(n => n.id !== id));
    };

    // Profile
    const updateProfile = (newData) => {
        setProfile(prev => ({ ...prev, ...newData }));
    };

    // Users
    const deleteUser = (id) => {
        setUsers(prev => prev.filter(u => u.id !== id));
        setStats(prev => prev.map(s => s.id === 'interns' ? { ...s, value: s.value - 1 } : s));
    };
=======
    const [notifications, setNotifications] = useState([
        { id: 'N1', title: 'Blog queue updated', unread: true },
        { id: 'N2', title: 'New user registered', unread: true },
        { id: 'N3', title: 'Report generated', unread: false },
    ]);

    const [profile, setProfile] = useState({
        name: 'Alex Supervisor',
        designation: 'Platform Administrator',
        email: 'admin@skillnest.com',
        phone: '+1 (555) 000-0000',
        role: 'Admin',
    });

    const [issues, setIssues] = useState([
        { id: 'I1', type: 'Security Alert', detail: 'Unauthorized access attempt detected in Sector 7.', time: '10 min ago', status: 'unresolved' },
        { id: 'I2', type: 'Database Latency', detail: 'High query response time in registry module.', time: '1 hour ago', status: 'in-progress' },
    ]);

    const deleteUser = (id) => setUsers((current) => current.filter((user) => user.id !== id));
    const approvePost = (id) => setPendingApprovals((current) => current.filter((post) => post.id !== id));
    const rejectPost = (id) => setPendingApprovals((current) => current.filter((post) => post.id !== id));
    const updateIssueStatus = (id, status) =>
        setIssues((current) => current.map((issue) => (issue.id === id ? { ...issue, status } : issue)));
    const deleteIssue = (id) => setIssues((current) => current.filter((issue) => issue.id !== id));
    const updateProfile = (nextProfile) =>
        setProfile((current) => ({
            ...current,
            ...nextProfile,
        }));
    const markNotificationsRead = () =>
        setNotifications((current) => current.map((notification) => ({ ...notification, unread: false })));
>>>>>>> Stashed changes

    return {
        stats,
        pendingApprovals,
        notifications,
        profile,
        issues,
        notifications,
        users,
        profile,
        actions: {
            approvePost,
            rejectPost,
            updateIssueStatus,
            deleteIssue,
<<<<<<< Updated upstream
            markAsRead,
            markAllAsRead,
            deleteNotification,
            updateProfile,
            deleteUser
=======
            updateProfile,
            markNotificationsRead,
>>>>>>> Stashed changes
        }
    };
};
