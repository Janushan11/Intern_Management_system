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

    return {
        stats,
        pendingApprovals,
        notifications,
        profile,
        issues,
        users,
        actions: {
            approvePost,
            rejectPost,
            updateIssueStatus,
            deleteIssue,
            updateProfile,
            markNotificationsRead,
        }
    };
};
