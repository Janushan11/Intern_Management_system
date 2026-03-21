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

    return {
        stats,
        pendingApprovals,
        issues,
        notifications,
        users,
        profile,
        actions: {
            approvePost,
            rejectPost,
            updateIssueStatus,
            deleteIssue,
            markAsRead,
            markAllAsRead,
            deleteNotification,
            updateProfile,
            deleteUser
        }
    };
};
