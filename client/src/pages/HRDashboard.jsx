import React, { useEffect, useMemo, useState } from 'react';
import {
    Eye,
    FileText,
    Loader2,
    Pencil,
    Plus,
    Send,
    Trash2,
    UserCheck,
    UserX,
} from 'lucide-react';
import {
    createHrPost,
    deleteHrPost,
    getHrApplications,
    getHrDashboard,
    respondToHrApplication,
    updateHrPost,
} from '../services/api';
import { notifyError, notifySuccess, notifyWarning } from '../utils/toast';
import { useAuth } from '../context/AuthContext';

const initialPostForm = {
    title: '',
    companyName: '',
    internshipType: 'Full-Time',
    category: '',
    image: '',
    salary: '',
    location: '',
    duration: '',
    applicationDeadline: '',
    description: '',
    requirements: '',
    responsibilities: '',
    skills: '',
    companyOverview: '',
    status: 'pending',
};

const initialPostErrors = {
    title: '',
    companyName: '',
    internshipType: '',
    category: '',
    description: '',
};

const tabs = [
    { id: 'overview', label: 'Dashboard Overview' },
    { id: 'posts', label: 'My Internship Posts' },
    { id: 'applications', label: 'Applications / Applicants' },
    { id: 'responses', label: 'Offer Letters / Responses' },
];

const formatDate = (value) => {
    if (!value) return 'Not set';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'Not set';
    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });
};

const statusTone = (status) => {
    switch (String(status || '').toLowerCase()) {
        case 'approved':
        case 'accepted':
        case 'hired':
            return 'bg-emerald-50 text-emerald-700';
        case 'pending':
        case 'reviewing':
            return 'bg-amber-50 text-amber-700';
        case 'rejected':
            return 'bg-rose-50 text-rose-700';
        default:
            return 'bg-slate-100 text-slate-700';
    }
};

export default function HRDashboard() {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('overview');
    const [dashboardData, setDashboardData] = useState(null);
    const [posts, setPosts] = useState([]);
    const [applications, setApplications] = useState([]);
    const [postForm, setPostForm] = useState(initialPostForm);
    const [postErrors, setPostErrors] = useState(initialPostErrors);
    const [editingPostId, setEditingPostId] = useState('');
    const [loading, setLoading] = useState(true);
    const [savingPost, setSavingPost] = useState(false);
    const [expandedApplicationId, setExpandedApplicationId] = useState('');
    const [responseModal, setResponseModal] = useState({
        open: false,
        application: null,
        status: 'accepted',
        hrResponseMessage: '',
        offerLetterUrl: '',
    });

    useEffect(() => {
        loadDashboard();
    }, []);

    useEffect(() => {
        const handleHashChange = () => {
            const hash = window.location.hash.replace('#', '');
            if (tabs.find((tab) => tab.id === hash)) {
                setActiveTab(hash);
            }
        };

        handleHashChange();
        window.addEventListener('hashchange', handleHashChange);
        return () => window.removeEventListener('hashchange', handleHashChange);
    }, []);

    const loadDashboard = async () => {
        setLoading(true);
        try {
            const [dashboardRes, applicationsRes] = await Promise.all([getHrDashboard(), getHrApplications()]);
            setDashboardData(dashboardRes.data);
            setPosts(dashboardRes.data.posts || []);
            setApplications(applicationsRes.data || []);
        } catch (error) {
            notifyError(error.response?.data?.message || 'Unable to load the HR dashboard.', 'Dashboard load failed');
        } finally {
            setLoading(false);
        }
    };

    const summaryCards = useMemo(() => {
        const summary = dashboardData?.summary || {};
        return [
            { label: 'Total Posts', value: summary.totalPosts || 0, tone: 'bg-cyan-50 text-cyan-700' },
            { label: 'Approved Posts', value: summary.approvedPosts || 0, tone: 'bg-emerald-50 text-emerald-700' },
            { label: 'Pending Review', value: summary.pendingPosts || 0, tone: 'bg-amber-50 text-amber-700' },
            { label: 'Pending Applicants', value: summary.pendingApplicants || 0, tone: 'bg-amber-50 text-amber-700' },
            { label: 'Accepted / Hired', value: summary.acceptedApplicants || 0, tone: 'bg-violet-50 text-violet-700' },
        ];
    }, [dashboardData]);

    const companyName = useMemo(
        () => user?.organization || posts.find((post) => post.companyName)?.companyName || 'Your Company Workspace',
        [posts, user?.organization],
    );

    const handlePostFormChange = (event) => {
        const { name, value } = event.target;
        setPostForm((current) => ({ ...current, [name]: value }));
        setPostErrors((current) => ({ ...current, [name]: '' }));
    };

    const resetPostForm = () => {
        setPostForm(initialPostForm);
        setPostErrors(initialPostErrors);
        setEditingPostId('');
    };

    const handleEditPost = (post) => {
        setEditingPostId(post._id);
        setPostForm({
            title: post.title || '',
            companyName: post.companyName || '',
            internshipType: post.internshipType || post.type || 'Full-Time',
            category: post.category || '',
            image: post.image || '',
            salary: post.stipend || '',
            location: post.location || '',
            duration: post.duration || '',
            applicationDeadline: post.applicationDeadline ? String(post.applicationDeadline).slice(0, 10) : post.deadline ? String(post.deadline).slice(0, 10) : '',
            description: post.description || '',
            requirements: Array.isArray(post.requirements) ? post.requirements.join('\n') : '',
            responsibilities: Array.isArray(post.responsibilities) ? post.responsibilities.join('\n') : '',
            skills: Array.isArray(post.skills) ? post.skills.join('\n') : '',
            companyOverview: post.companyOverview || '',
            status: post.status || 'pending',
        });
        setPostErrors(initialPostErrors);
        setActiveTab('posts');
    };

    const validatePostForm = () => {
        const nextErrors = {
            title: postForm.title.trim() ? '' : 'Job title is required.',
            companyName: postForm.companyName.trim() ? '' : 'Company name is required.',
            internshipType: postForm.internshipType.trim() ? '' : 'Internship type is required.',
            category: postForm.category.trim() ? '' : 'Category / field is required.',
            description: postForm.description.trim() ? '' : 'Full job description is required.',
        };

        setPostErrors(nextErrors);
        return !Object.values(nextErrors).some(Boolean);
    };

    const handleSavePost = async (event) => {
        event.preventDefault();
        if (!validatePostForm()) {
            notifyWarning('Please fill in the required fields before saving.', 'Required fields missing');
            return;
        }
        setSavingPost(true);
        try {
            if (editingPostId) {
                await updateHrPost(editingPostId, postForm);
                notifySuccess('Internship post updated and sent back for admin review.', 'Post updated');
            } else {
                await createHrPost(postForm);
                notifySuccess('Internship post created and sent for admin approval.', 'Post created');
            }
            resetPostForm();
            await loadDashboard();
        } catch (error) {
            notifyError(error.response?.data?.message || 'Unable to save internship post.', 'Save failed');
        } finally {
            setSavingPost(false);
        }
    };

    const handleDeletePost = async (postId) => {
        if (!window.confirm('Delete this internship post?')) return;
        try {
            await deleteHrPost(postId);
            notifySuccess('Internship post deleted successfully.', 'Post deleted');
            if (editingPostId === postId) resetPostForm();
            await loadDashboard();
        } catch (error) {
            notifyError(error.response?.data?.message || 'Unable to delete internship post.', 'Delete failed');
        }
    };

    const openResponseModal = (application, status) => {
        setResponseModal({
            open: true,
            application,
            status,
            hrResponseMessage:
                status === 'rejected'
                    ? 'Thank you for your interest in this internship. After careful review, we have decided to move forward with other candidates. We appreciate your time and encourage you to apply again in the future.'
                    : `Congratulations, you have been selected for the ${application?.internshipTitle || 'internship'} position.`,
            offerLetterUrl: application?.offerLetterUrl || '',
        });
    };

    const submitResponse = async () => {
        if (!responseModal.application) return;
        if (!responseModal.hrResponseMessage.trim()) {
            notifyWarning('Please add a response message before sending.', 'Message required');
            return;
        }
        try {
            await respondToHrApplication(responseModal.application._id, {
                status: responseModal.status,
                hrResponseMessage: responseModal.hrResponseMessage,
                offerLetterUrl: responseModal.offerLetterUrl,
            });
            notifySuccess('Application response saved successfully.', 'Response sent');
            setResponseModal({ open: false, application: null, status: 'accepted', hrResponseMessage: '', offerLetterUrl: '' });
            await loadDashboard();
        } catch (error) {
            notifyError(error.response?.data?.message || 'Unable to save the HR response.', 'Response failed');
        }
    };

    const groupedPosts = useMemo(
        () =>
            posts.map((post) => ({
                ...post,
                applicants: applications.filter((application) => String(application.internshipId?._id || application.internshipId) === String(post._id)),
            })),
        [posts, applications],
    );

    const responseItems = useMemo(
        () => applications.filter((application) => application.hrResponseMessage),
        [applications],
    );

    const recentPosts = useMemo(() => posts.slice(0, 3), [posts]);
    const recentApplications = useMemo(() => applications.slice(0, 4), [applications]);

    if (loading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <Loader2 className="h-10 w-10 animate-spin text-[#14B8A6]" />
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <section className="rounded-[2rem] border border-slate-200 bg-[radial-gradient(circle_at_top_right,_rgba(45,212,191,0.16),_transparent_28%),linear-gradient(135deg,#f8fafc_0%,#e0f2fe_52%,#ccfbf1_100%)] p-8 text-slate-900 shadow-[0_24px_80px_rgba(15,23,42,0.08)]">
                <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
                    <div className="max-w-3xl">
                        <p className="text-xs font-black uppercase tracking-[0.35em] text-teal-600">Job Giver Workspace</p>
                        <h1 className="mt-4 text-4xl font-black tracking-tight">Manage internship posts, applicants, and hiring responses.</h1>
                        <p className="mt-4 text-sm font-medium leading-7 text-slate-600">
                            Each registered HR account manages only its own company internship posts, incoming applicants, and hiring decisions from this dashboard.
                        </p>
                        <button
                            type="button"
                            onClick={() => { console.log('DEBUG: Create Post button clicked'); setActiveTab('posts'); }}
                            className="mt-6 inline-flex items-center gap-3 rounded-2xl bg-[linear-gradient(135deg,#0f766e_0%,#14b8a6_100%)] px-6 py-3.5 text-[11px] font-black uppercase tracking-[0.18em] text-white shadow-[0_14px_32px_rgba(20,184,166,0.22)] transition-all hover:-translate-y-0.5 hover:shadow-[0_18px_38px_rgba(20,184,166,0.28)]"
                        >
                            <Plus className="h-4 w-4" />
                            Create Post
                        </button>
                    </div>

                    <div className="rounded-[1.75rem] border border-white/60 bg-white/70 p-5 backdrop-blur-md shadow-sm xl:min-w-[320px]">
                        <p className="text-[11px] font-black uppercase tracking-[0.22em] text-teal-600">Applications Management</p>
                        <h2 className="mt-3 text-2xl font-black tracking-tight text-slate-900">{companyName}</h2>
                        <p className="mt-3 text-sm font-medium leading-6 text-slate-600">
                            Review applicants, send acceptance or rejection responses, and keep hiring activity scoped to this HR account only.
                        </p>
                    </div>
                </div>
            </section>

            <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-5">
                {summaryCards.map((metric) => (
                    <div key={metric.label} className="rounded-[1.75rem] border border-slate-200 bg-[linear-gradient(180deg,#ffffff_0%,#f8fafc_100%)] p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-[0_18px_45px_rgba(15,23,42,0.08)]">
                        <div className={`inline-flex rounded-2xl px-4 py-2 text-[11px] font-black uppercase tracking-[0.22em] ${metric.tone}`}>
                            {metric.label}
                        </div>
                        <p className="mt-5 text-4xl font-black tracking-tight text-slate-900">{metric.value}</p>
                    </div>
                ))}
            </section>

            <section className="rounded-[2rem] border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                <div className="flex flex-wrap gap-3">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => setActiveTab(tab.id)}
                            className={`rounded-2xl px-4 py-3 text-sm font-black uppercase tracking-[0.16em] transition ${
                                activeTab === tab.id
                                    ? 'border border-teal-200 bg-[linear-gradient(135deg,#0f766e_0%,#14b8a6_100%)] text-white shadow-[0_12px_30px_rgba(20,184,166,0.24)]'
                                    : 'bg-slate-50 text-slate-600 hover:bg-teal-50 hover:text-teal-700'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </section>

            {activeTab === 'overview' && (
                <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
                    <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                        <p className="text-xs font-black uppercase tracking-[0.28em] text-teal-600">Dashboard Overview</p>
                        <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-900">Your company hiring snapshot</h2>

                        <div className="mt-6 grid gap-4 md:grid-cols-2">
                            {summaryCards.map((metric) => (
                                <div key={metric.label} className="rounded-[1.5rem] border border-slate-200 bg-slate-50 p-5">
                                    <div className={`inline-flex rounded-2xl px-4 py-2 text-[11px] font-black uppercase tracking-[0.22em] ${metric.tone}`}>
                                        {metric.label}
                                    </div>
                                    <p className="mt-4 text-3xl font-black tracking-tight text-slate-900">{metric.value}</p>
                                </div>
                            ))}
                        </div>

                        <div className="mt-6 rounded-[1.5rem] border border-slate-200 bg-slate-50 p-5">
                            <p className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-400">Workspace Focus</p>
                            <p className="mt-3 text-sm leading-7 text-slate-600">
                                Use this overview to track the health of your internship hiring flow, then switch to the applications tab to review interns and send responses.
                            </p>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                            <div className="flex items-center justify-between gap-4">
                                <div>
                                    <p className="text-xs font-black uppercase tracking-[0.28em] text-teal-600">Recent Internship Posts</p>
                                    <h2 className="mt-2 text-2xl font-black tracking-tight text-slate-900">Latest company posts</h2>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setActiveTab('posts')}
                                    className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-black uppercase tracking-[0.12em] text-slate-700 transition hover:border-teal-200 hover:bg-teal-50 hover:text-teal-700"
                                >
                                    Manage Posts
                                </button>
                            </div>

                            <div className="mt-5 space-y-3">
                                {recentPosts.length === 0 ? (
                                    <div className="rounded-[1.25rem] border border-dashed border-slate-200 bg-slate-50 px-5 py-6 text-center text-sm font-medium text-slate-500">
                                        No internship posts created yet.
                                    </div>
                                ) : (
                                    recentPosts.map((post) => (
                                        <div key={post._id} className="rounded-[1.25rem] border border-slate-200 bg-slate-50 p-4">
                                            <div className="flex items-start justify-between gap-4">
                                                <div>
                                                    <h3 className="text-lg font-black tracking-tight text-slate-900">{post.title}</h3>
                                                    <p className="mt-2 text-sm font-semibold text-slate-600">{post.companyName}</p>
                                                </div>
                                                <span className={`rounded-full px-3 py-2 text-[11px] font-black uppercase tracking-[0.16em] ${statusTone(post.status)}`}>
                                                    {post.status}
                                                </span>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                            <div className="flex items-center justify-between gap-4">
                                <div>
                                    <p className="text-xs font-black uppercase tracking-[0.28em] text-teal-600">Recent Applications</p>
                                    <h2 className="mt-2 text-2xl font-black tracking-tight text-slate-900">Newest intern activity</h2>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setActiveTab('applications')}
                                    className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-black uppercase tracking-[0.12em] text-slate-700 transition hover:border-teal-200 hover:bg-teal-50 hover:text-teal-700"
                                >
                                    Review Applicants
                                </button>
                            </div>

                            <div className="mt-5 space-y-3">
                                {recentApplications.length === 0 ? (
                                    <div className="rounded-[1.25rem] border border-dashed border-slate-200 bg-slate-50 px-5 py-6 text-center text-sm font-medium text-slate-500">
                                        No applications have arrived yet.
                                    </div>
                                ) : (
                                    recentApplications.map((application) => (
                                        <div key={application._id} className="rounded-[1.25rem] border border-slate-200 bg-slate-50 p-4">
                                            <div className="flex items-start justify-between gap-4">
                                                <div>
                                                    <h3 className="text-lg font-black tracking-tight text-slate-900">{application.internName}</h3>
                                                    <p className="mt-2 text-sm font-semibold text-slate-600">
                                                        {application.jobTitle || application.internshipTitle} · {application.companyName || companyName}
                                                    </p>
                                                </div>
                                                <span className={`rounded-full px-3 py-2 text-[11px] font-black uppercase tracking-[0.16em] ${statusTone(application.status)}`}>
                                                    {application.status}
                                                </span>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>
                </section>
            )}

            {activeTab === 'posts' && (
                <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
                    <form data-testid="hr-post-form" onSubmit={handleSavePost} className="rounded-[2rem] border border-slate-200 bg-[linear-gradient(180deg,#ffffff_0%,#f8fafc_100%)] p-6 shadow-sm sm:p-8">
                        <div className="flex items-center justify-between gap-4">
                            <div>
                                <p className="text-xs font-black uppercase tracking-[0.28em] text-teal-600">Internship Post Form</p>
                                <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-900">
                                    {editingPostId ? 'Edit internship post' : 'Create internship post'}
                                </h2>
                            </div>
                            {editingPostId && (
                                <button
                                    type="button"
                                    onClick={resetPostForm}
                                    className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-black uppercase tracking-[0.16em] text-slate-600 transition hover:border-teal-200 hover:bg-teal-50 hover:text-teal-700"
                                >
                                    Cancel Edit
                                </button>
                            )}
                        </div>

                        <div className="mt-8 grid gap-5 md:grid-cols-2">
                            {[
                                ['title', 'Job Title'],
                                ['companyName', 'Company Name'],
                                ['category', 'Category / Field'],
                                ['image', 'Cover Image URL'],
                                ['salary', 'Salary / Stipend'],
                                ['location', 'Location'],
                                ['duration', 'Duration'],
                            ].map(([name, label]) => (
                                <label key={name} className="flex flex-col gap-2">
                                    <span className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-500">{label}</span>
                                    <input
                                        type="text"
                                        name={name}
                                        value={postForm[name]}
                                        onChange={handlePostFormChange}
                                        className={`rounded-2xl border bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-inner shadow-slate-100 outline-none transition focus:bg-white ${
                                            postErrors[name]
                                                ? 'border-rose-300 focus:border-rose-400'
                                                : 'border-slate-200 focus:border-teal-400'
                                        }`}
                                    />
                                    {postErrors[name] ? <span className="text-xs font-bold text-rose-500">{postErrors[name]}</span> : null}
                                </label>
                            ))}

                            <label className="flex flex-col gap-2">
                                <span className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-500">Internship Type</span>
                                <select
                                    name="internshipType"
                                    value={postForm.internshipType}
                                    onChange={handlePostFormChange}
                                    className={`rounded-2xl border bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-inner shadow-slate-100 outline-none transition focus:bg-white ${
                                        postErrors.internshipType
                                            ? 'border-rose-300 focus:border-rose-400'
                                            : 'border-slate-200 focus:border-teal-400'
                                    }`}
                                >
                                    {['Full-Time', 'Part-Time', 'Hybrid', 'Remote', 'On-Site'].map((option) => (
                                        <option key={option} value={option}>{option}</option>
                                    ))}
                                </select>
                                {postErrors.internshipType ? <span className="text-xs font-bold text-rose-500">{postErrors.internshipType}</span> : null}
                            </label>

                            <div className="flex flex-col gap-2">
                                <span className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-500">Review Status</span>
                                <div className="rounded-2xl border border-amber-100 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-700 shadow-inner shadow-amber-100/60">
                                    HR posts are submitted as pending and become public only after admin approval.
                                </div>
                            </div>

                            <label className="flex flex-col gap-2 md:col-span-2">
                                <span className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-500">Application Deadline</span>
                                <input
                                    type="date"
                                    name="applicationDeadline"
                                    value={postForm.applicationDeadline}
                                    onChange={handlePostFormChange}
                                    className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-inner shadow-slate-100 outline-none transition focus:border-teal-400 focus:bg-white"
                                />
                            </label>

                            {[
                                ['description', 'Full Job Description'],
                                ['requirements', 'Requirements / Qualifications'],
                                ['responsibilities', 'Responsibilities'],
                                ['skills', 'Skills / Keywords'],
                                ['companyOverview', 'Company Overview'],
                            ].map(([name, label]) => (
                                <label key={name} className="flex flex-col gap-2 md:col-span-2">
                                    <span className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-500">{label}</span>
                                    <textarea
                                        rows={name === 'description' ? 5 : 4}
                                        name={name}
                                        value={postForm[name]}
                                        onChange={handlePostFormChange}
                                        className={`rounded-2xl border bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-inner shadow-slate-100 outline-none transition focus:bg-white ${
                                            postErrors[name]
                                                ? 'border-rose-300 focus:border-rose-400'
                                                : 'border-slate-200 focus:border-teal-400'
                                        }`}
                                    />
                                    {postErrors[name] ? <span className="text-xs font-bold text-rose-500">{postErrors[name]}</span> : null}
                                </label>
                            ))}
                        </div>

                        <div className="mt-6 flex flex-wrap gap-3">
                            <button
                                type="submit"
                                data-testid={editingPostId ? undefined : 'hr-post-create'}
                                disabled={savingPost}
                                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[linear-gradient(135deg,#0f766e_0%,#14b8a6_100%)] px-5 py-3 text-sm font-black uppercase tracking-[0.16em] text-white shadow-[0_12px_30px_rgba(20,184,166,0.22)] transition hover:brightness-105"
                            >
                                {savingPost ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                                {editingPostId ? 'Update Post' : 'Create Post'}
                            </button>
                        </div>
                    </form>

                    <div className="rounded-[2rem] border border-slate-200 bg-[linear-gradient(180deg,#ffffff_0%,#f8fafc_100%)] p-6 shadow-sm sm:p-8">
                        <p className="text-xs font-black uppercase tracking-[0.28em] text-teal-600">My Internship Posts</p>
                        <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-900">Manage pending, approved, and rejected openings</h2>

                        <div className="mt-6 space-y-4">
                            {posts.length === 0 ? (
                                <div className="rounded-[1.5rem] border border-dashed border-slate-200 bg-slate-50 px-5 py-8 text-center text-sm font-medium text-slate-500">
                                    No internship posts created yet.
                                </div>
                            ) : (
                                posts.map((post) => (
                                    <article key={post._id} className="rounded-[1.5rem] border border-slate-200 bg-white p-5 shadow-sm transition hover:border-teal-200 hover:shadow-[0_16px_40px_rgba(15,23,42,0.08)]">
                                        <div className="flex items-start justify-between gap-4">
                                            <div>
                                                <h3 className="text-xl font-black tracking-tight text-slate-900">{post.title}</h3>
                                                <p className="mt-2 text-sm font-bold uppercase tracking-[0.12em] text-teal-700">{post.companyName}</p>
                                            </div>
                                            <span className={`rounded-full px-3 py-2 text-[11px] font-black uppercase tracking-[0.16em] ${statusTone(post.status)}`}>
                                                {post.status}
                                            </span>
                                        </div>

                                        <div className="mt-4 grid gap-3 text-sm font-medium text-slate-600 sm:grid-cols-2">
                                            <p>{post.internshipType || post.type}</p>
                                            <p>{post.category}</p>
                                            <p>{post.companyName}</p>
                                            <p>{post.location || 'Location not specified'}</p>
                                            <p>{post.stipend || 'Stipend not specified'}</p>
                                        </div>

                                        <div className="mt-5 flex flex-wrap gap-3">
                                            <button type="button" data-testid="hr-post-edit" onClick={() => handleEditPost(post)} className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-black uppercase tracking-[0.12em] text-slate-700 transition hover:border-teal-200 hover:bg-teal-50 hover:text-teal-700">
                                                <Pencil className="h-4 w-4" />
                                                Edit
                                            </button>
                                            <button type="button" data-testid="hr-post-delete" onClick={() => handleDeletePost(post._id)} className="inline-flex items-center gap-2 rounded-2xl border border-rose-100 bg-white px-4 py-3 text-sm font-black uppercase tracking-[0.12em] text-rose-600 transition hover:bg-rose-50">
                                                <Trash2 className="h-4 w-4" />
                                                Delete
                                            </button>
                                        </div>
                                    </article>
                                ))
                            )}
                        </div>
                    </div>
                </section>
            )}

            {activeTab === 'applications' && (
                <section className="space-y-6">
                    {groupedPosts.length === 0 ? (
                        <div className="rounded-[2rem] border border-dashed border-slate-200 bg-white px-6 py-12 text-center text-sm font-medium text-slate-500 shadow-sm">
                            Create an internship post first, then incoming intern applications will appear here.
                        </div>
                    ) : (
                        groupedPosts.map((post) => (
                            <article key={post._id} className="rounded-[2rem] border border-slate-200 bg-[linear-gradient(180deg,#ffffff_0%,#f8fafc_100%)] p-6 shadow-sm sm:p-8">
                                <div className="flex items-center justify-between gap-4">
                                    <div>
                                        <p className="text-xs font-black uppercase tracking-[0.28em] text-teal-600">Applications / Applicants</p>
                                        <h2 className="mt-2 text-2xl font-black tracking-tight text-slate-900">{post.title}</h2>
                                    </div>
                                    <span className="rounded-full bg-slate-100 px-4 py-2 text-xs font-black uppercase tracking-[0.16em] text-slate-700">
                                        {post.applicants.length} applicants
                                    </span>
                                </div>

                                <div className="mt-6 space-y-4">
                                    {post.applicants.length === 0 ? (
                                        <div className="rounded-[1.5rem] border border-dashed border-slate-200 bg-slate-50 px-5 py-8 text-center text-sm font-medium text-slate-500">
                                            No applicants yet for this post.
                                        </div>
                                    ) : (
                                        post.applicants.map((application) => {
                                            const isExpanded = expandedApplicationId === application._id;

                                            return (
                                                <div key={application._id} className="rounded-[1.5rem] border border-slate-200 bg-white p-5 shadow-sm">
                                                    <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
                                                        <div className="space-y-3">
                                                            <h3 className="text-lg font-black tracking-tight text-slate-900">{application.internName}</h3>
                                                            <div className="grid gap-2 text-sm font-medium text-slate-600 sm:grid-cols-2">
                                                                <p>{application.internEmail}</p>
                                                                <p>{application.internPhone || 'Phone not available'}</p>
                                                                <p>{application.jobTitle || application.internshipTitle}</p>
                                                                <p>{application.companyName || post.companyName}</p>
                                                                <p>Applied: {formatDate(application.appliedAt || application.createdAt)}</p>
                                                            </div>
                                                            {isExpanded && (
                                                                <div className="rounded-[1.25rem] border border-slate-200 bg-white p-4">
                                                                    <p className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-400">Applicant Details</p>
                                                                    <p className="mt-3 text-sm leading-7 text-slate-600">
                                                                        {application.coverLetter || 'No cover letter submitted.'}
                                                                    </p>
                                                                    {application.hrResponseMessage && (
                                                                        <div className="mt-4 rounded-[1rem] bg-slate-50 p-4">
                                                                            <p className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-400">Latest HR Response</p>
                                                                            <p className="mt-3 text-sm leading-7 text-slate-600">
                                                                                {application.hrResponseMessage}
                                                                            </p>
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            )}
                                                        </div>

                                                        <div className="xl:w-[280px]">
                                                            <span className={`inline-flex rounded-full px-3 py-2 text-[11px] font-black uppercase tracking-[0.16em] ${statusTone(application.status)}`}>
                                                                {application.status}
                                                            </span>
                                                            {!['rejected', 'accepted'].includes(String(application.status || '').toLowerCase()) && (
                                                                <div className="mt-4 grid gap-3">
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => setExpandedApplicationId((current) => (current === application._id ? '' : application._id))}
                                                                        className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-black uppercase tracking-[0.12em] text-slate-700 transition hover:border-teal-200 hover:bg-teal-50 hover:text-teal-700"
                                                                    >
                                                                        <Eye className="h-4 w-4" />
                                                                        View
                                                                    </button>
                                                                    <button type="button" onClick={() => openResponseModal(application, 'accepted')} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[linear-gradient(135deg,#059669_0%,#10b981_100%)] px-4 py-3 text-sm font-black uppercase tracking-[0.12em] text-white shadow-[0_10px_24px_rgba(16,185,129,0.22)] transition hover:brightness-105">
                                                                        <UserCheck className="h-4 w-4" />
                                                                        Accept
                                                                    </button>
                                                                    <button type="button" onClick={() => openResponseModal(application, 'rejected')} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[linear-gradient(135deg,#e11d48_0%,#f43f5e_100%)] px-4 py-3 text-sm font-black uppercase tracking-[0.12em] text-white shadow-[0_10px_24px_rgba(244,63,94,0.22)] transition hover:brightness-105">
                                                                        <UserX className="h-4 w-4" />
                                                                        Reject
                                                                    </button>
                                                                    <button type="button" onClick={() => openResponseModal(application, 'hired')} className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-black uppercase tracking-[0.12em] text-slate-700 transition hover:border-teal-200 hover:bg-teal-50 hover:text-teal-700">
                                                                        <Send className="h-4 w-4" />
                                                                        Send Offer
                                                                    </button>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })
                                    )}
                                </div>
                            </article>
                        ))
                    )}
                </section>
            )}

            {activeTab === 'responses' && (
                <section className="rounded-[2rem] border border-slate-200 bg-[linear-gradient(180deg,#ffffff_0%,#f8fafc_100%)] p-6 shadow-sm sm:p-8">
                    <p className="text-xs font-black uppercase tracking-[0.28em] text-teal-600">Messages / Responses</p>
                    <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-900">Review sent responses and hiring messages</h2>

                    <div className="mt-6 space-y-4">
                        {responseItems.length === 0 ? (
                            <div className="rounded-[1.5rem] border border-dashed border-slate-200 bg-slate-50 px-5 py-8 text-center text-sm font-medium text-slate-500">
                                No HR responses have been sent yet.
                            </div>
                        ) : (
                            responseItems.map((application) => (
                                <article key={application._id} className="rounded-[1.5rem] border border-slate-200 bg-white p-5 shadow-sm">
                                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                        <div>
                                            <h3 className="text-lg font-black tracking-tight text-slate-900">{application.internName}</h3>
                                            <p className="mt-1 text-sm font-bold uppercase tracking-[0.12em] text-teal-700">{application.internshipTitle}</p>
                                        </div>
                                        <span className={`rounded-full px-3 py-2 text-[11px] font-black uppercase tracking-[0.16em] ${statusTone(application.status)}`}>
                                            {application.status}
                                        </span>
                                    </div>
                                    <p className="mt-4 text-sm leading-7 text-slate-600">{application.hrResponseMessage}</p>
                                    {application.offerLetterUrl && (
                                        <a href={application.offerLetterUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm font-black uppercase tracking-[0.12em] text-teal-700 hover:underline">
                                            <FileText className="h-4 w-4" />
                                            View Offer Letter
                                        </a>
                                    )}
                                    <div className="mt-5 grid gap-3 sm:grid-cols-3">
                                        <button type="button" onClick={() => openResponseModal(application, 'accepted')} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[linear-gradient(135deg,#059669_0%,#10b981_100%)] px-4 py-3 text-sm font-black uppercase tracking-[0.12em] text-white shadow-[0_10px_24px_rgba(16,185,129,0.22)] transition hover:brightness-105">
                                            <UserCheck className="h-4 w-4" />
                                            Accept
                                        </button>
                                        <button type="button" onClick={() => openResponseModal(application, 'rejected')} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[linear-gradient(135deg,#e11d48_0%,#f43f5e_100%)] px-4 py-3 text-sm font-black uppercase tracking-[0.12em] text-white shadow-[0_10px_24px_rgba(244,63,94,0.22)] transition hover:brightness-105">
                                            <UserX className="h-4 w-4" />
                                            Reject
                                        </button>
                                        <button type="button" onClick={() => openResponseModal(application, 'hired')} className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-black uppercase tracking-[0.12em] text-slate-700 transition hover:border-teal-200 hover:bg-teal-50 hover:text-teal-700">
                                            <Send className="h-4 w-4" />
                                            Send Offer
                                        </button>
                                    </div>
                                </article>
                            ))
                        )}
                    </div>
                </section>
            )}

            {responseModal.open && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 px-4">
                    <div className="w-full max-w-2xl rounded-[2rem] bg-[linear-gradient(180deg,#ffffff_0%,#f8fafc_100%)] p-6 shadow-2xl sm:p-8">
                        <div className="flex items-start justify-between gap-4">
                            <div>
                                <p className="text-xs font-black uppercase tracking-[0.28em] text-teal-600">Applicant Response</p>
                                <h2 className="mt-2 text-2xl font-black tracking-tight text-slate-900">
                                    {responseModal.status === 'rejected' ? 'Send rejection response' : 'Send hiring response'}
                                </h2>
                            </div>
                            <button type="button" onClick={() => setResponseModal({ open: false, application: null, status: 'accepted', hrResponseMessage: '', offerLetterUrl: '' })} className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-black uppercase tracking-[0.12em] text-slate-500">
                                Close
                            </button>
                        </div>

                        <div className="mt-6 space-y-5">
                            <label className="flex flex-col gap-2">
                                <span className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-500">Response Message</span>
                                <textarea
                                    rows={6}
                                    value={responseModal.hrResponseMessage}
                                    onChange={(event) => setResponseModal((current) => ({ ...current, hrResponseMessage: event.target.value }))}
                                    className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 shadow-inner shadow-slate-100 outline-none transition focus:border-teal-400 focus:bg-white"
                                />
                            </label>

                            <label className="flex flex-col gap-2">
                                <span className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-500">Offer Letter URL (optional)</span>
                                <input
                                    type="text"
                                    value={responseModal.offerLetterUrl}
                                    onChange={(event) => setResponseModal((current) => ({ ...current, offerLetterUrl: event.target.value }))}
                                    className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-inner shadow-slate-100 outline-none transition focus:border-teal-400 focus:bg-white"
                                />
                            </label>

                            <button type="button" data-testid="application-response-save" onClick={submitResponse} className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[linear-gradient(135deg,#0f766e_0%,#14b8a6_100%)] px-5 py-3 text-sm font-black uppercase tracking-[0.16em] text-white shadow-[0_12px_30px_rgba(20,184,166,0.22)] transition hover:brightness-105">
                                <Send className="h-4 w-4" />
                                Save Response
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
