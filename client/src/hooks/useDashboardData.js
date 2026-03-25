import { useEffect, useMemo, useState } from 'react';
import { deleteAdminUser, deleteBlog, getAdminDashboard, getAdminUsers, getBlogs, updateBlog } from '../services/api';

const getStoredAdminProfile = () => {
    const stored = localStorage.getItem('userInfo');

    if (!stored) {
        return {
            name: 'Admin User',
            email: 'admin@gmail.com',
            designation: 'Principal Operations Admin',
            phone: '',
            bio: '',
            lastLogin: new Date().toLocaleString(),
        };
    }

    try {
        const parsed = JSON.parse(stored);
        return {
            name: parsed?.name || 'Admin User',
            email: parsed?.email || 'admin@gmail.com',
            designation: 'Principal Operations Admin',
            phone: parsed?.phone || '',
            bio: '',
            lastLogin: new Date().toLocaleString(),
        };
    } catch {
        return {
            name: 'Admin User',
            email: 'admin@gmail.com',
            designation: 'Principal Operations Admin',
            phone: '',
            bio: '',
            lastLogin: new Date().toLocaleString(),
        };
    }
};

export const useDashboardData = () => {
    const [loading, setLoading] = useState(true);
    const [summary, setSummary] = useState({});
    const [blogs, setBlogs] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [issues, setIssues] = useState([]);
    const [users, setUsers] = useState([]);
    const [profile, setProfile] = useState(getStoredAdminProfile);

    const hydrate = async () => {
        setLoading(true);
        try {
            const [{ data: dashboardData }, { data: allBlogs }, { data: adminUsers }] = await Promise.all([
                getAdminDashboard(),
                getBlogs({ scope: 'all' }),
                getAdminUsers(),
            ]);

            const liveBlogs = Array.isArray(allBlogs) ? allBlogs : [];
            const liveUsers = Array.isArray(adminUsers) ? adminUsers : [];
            const pendingBlogs = liveBlogs.filter((blog) => blog.status === 'pending');
            const rejectedBlogs = liveBlogs.filter((blog) => blog.status === 'rejected');

            setSummary(dashboardData.summary || {});
            setBlogs(liveBlogs);
            setUsers(liveUsers);
            setNotifications(
                pendingBlogs.map((blog) => ({
                    id: blog._id,
                    title: 'Blog approval pending',
                    desc: `${blog.author?.name || 'A user'} submitted "${blog.title}" for review.`,
                    time: new Date(blog.createdAt).toLocaleDateString(),
                    priority: 'High',
                    category: 'Approval',
                    icon: 'article',
                    unread: true,
                })),
            );
            setIssues(
                rejectedBlogs.map((blog) => ({
                    id: blog._id,
                    type: 'Rejected Blog Post',
                    detail: blog.title,
                    status: 'resolved',
                    time: new Date(blog.updatedAt || blog.createdAt).toLocaleDateString(),
                })),
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        hydrate();
    }, []);

    const stats = useMemo(() => {
        const publishedCount = blogs.filter((blog) => blog.status === 'approved').length;
        const pendingCount = blogs.filter((blog) => blog.status === 'pending').length;
        const rejectedCount = blogs.filter((blog) => blog.status === 'rejected').length;

        return [
            { id: 'users', label: 'Total Users', value: summary.totalUsers || 0, trend: `${summary.internCount || 0} interns`, icon: 'group' },
            { id: 'interns', label: 'Intern Accounts', value: summary.internCount || 0, trend: `${summary.hrCount || 0} HR`, icon: 'school' },
            { id: 'articles', label: 'Total Articles', value: blogs.length, trend: `${publishedCount} published`, icon: 'article' },
            { id: 'pending', label: 'Pending Review', value: pendingCount, trend: `${rejectedCount} rejected`, icon: 'pending_actions' },
        ];
    }, [blogs, summary]);

    const pendingApprovals = useMemo(
        () =>
            blogs
                .filter((blog) => blog.status === 'pending')
                .map((blog) => ({
                    id: blog._id,
                    company: blog.author?.name || 'Unknown Author',
                    title: blog.title,
                    date: new Date(blog.createdAt).toLocaleDateString(),
                    status: 'Pending',
                    logo: `https://ui-avatars.com/api/?name=${encodeURIComponent(blog.author?.name || 'User')}&background=0F172A&color=fff&bold=true`,
                })),
        [blogs],
    );

    const approvePost = async (id) => {
        await updateBlog(id, { status: 'approved' });
        await hydrate();
    };

    const rejectPost = async (id) => {
        await updateBlog(id, { status: 'rejected' });
        await hydrate();
    };

    const deletePost = async (id) => {
        await deleteBlog(id);
        await hydrate();
    };

    const updateIssueStatus = (id, status) =>
        setIssues((current) => current.map((issue) => (issue.id === id ? { ...issue, status } : issue)));
    const deleteIssue = (id) => setIssues((current) => current.filter((issue) => issue.id !== id));
    const updateProfile = (nextProfile) => setProfile((current) => ({ ...current, ...nextProfile }));
    const markNotificationsRead = () =>
        setNotifications((current) => current.map((notification) => ({ ...notification, unread: false })));
    const deleteUser = async (id) => {
        await deleteAdminUser(id);
        await hydrate();
    };

    return {
        loading,
        stats,
        pendingApprovals,
        notifications,
        profile,
        issues,
        users,
        actions: {
            approvePost,
            rejectPost,
            deletePost,
            updateIssueStatus,
            deleteIssue,
            updateProfile,
            markNotificationsRead,
            deleteUser,
        },
    };
};
