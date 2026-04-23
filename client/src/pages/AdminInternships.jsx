import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Loader2, MapPin, RefreshCcw, ShieldCheck, XCircle } from 'lucide-react';
import {
    approveAdminInternship,
    getAdminInternships,
    rejectAdminInternship,
} from '../services/api';
import { notifyError, notifySuccess } from '../utils/toast';

const statusTone = {
    pending: 'bg-amber-50 text-amber-700 border-amber-100',
    approved: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    rejected: 'bg-rose-50 text-rose-700 border-rose-100',
};

const tabs = ['pending', 'approved', 'rejected'];

const formatDate = (value) => {
    if (!value) return 'Not available';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'Not available';
    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });
};

export default function AdminInternships() {
    const [activeTab, setActiveTab] = useState('pending');
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState('');

    const loadInternships = async (status = activeTab) => {
        setLoading(true);
        try {
            const { data } = await getAdminInternships(status);
            setPosts(Array.isArray(data) ? data : []);
        } catch (error) {
            notifyError(error.response?.data?.message || 'Unable to load internship approvals.', 'Load failed');
            setPosts([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadInternships(activeTab);
    }, [activeTab]);

    const summary = useMemo(
        () => ({
            pending: posts.filter((post) => post.status === 'pending').length,
            approved: posts.filter((post) => post.status === 'approved').length,
            rejected: posts.filter((post) => post.status === 'rejected').length,
        }),
        [posts],
    );

    const handleApprove = async (postId) => {
        setProcessingId(postId);
        try {
            await approveAdminInternship(postId);
            notifySuccess('Internship approved and published to the public internships page.', 'Internship approved');
            setPosts((current) => current.filter((post) => post._id !== postId));
        } catch (error) {
            notifyError(error.response?.data?.message || 'Unable to approve internship post.', 'Approval failed');
        } finally {
            setProcessingId('');
        }
    };

    const handleReject = async (postId) => {
        setProcessingId(postId);
        try {
            await rejectAdminInternship(postId);
            notifySuccess('Internship rejected and kept hidden from the public internships page.', 'Internship rejected');
            setPosts((current) => current.filter((post) => post._id !== postId));
        } catch (error) {
            notifyError(error.response?.data?.message || 'Unable to reject internship post.', 'Rejection failed');
        } finally {
            setProcessingId('');
        }
    };

    return (
        <div className="w-full animate-in fade-in duration-700">
            <div className="mb-10 rounded-[2.5rem] border border-slate-200 bg-[linear-gradient(135deg,#0f172a_0%,#12324a_55%,#14b8a6_100%)] px-8 py-10 text-white shadow-[0_24px_80px_rgba(15,23,42,0.18)]">
                <div className="flex flex-col gap-8 xl:flex-row xl:items-end xl:justify-between">
                    <div className="max-w-3xl">
                        <p className="text-xs font-black uppercase tracking-[0.32em] text-teal-200">Internship Governance</p>
                        <h1 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl">Review HR internship posts before they go live.</h1>
                        <p className="mt-5 max-w-2xl text-sm font-medium leading-7 text-slate-200">
                            Every HR-created internship now enters this approval queue first. Approve to publish it publicly, or reject it to keep it hidden from interns.
                        </p>
                    </div>

                    <div className="rounded-[1.75rem] border border-white/10 bg-white/10 p-5 backdrop-blur-md shadow-[0_20px_45px_rgba(0,0,0,0.15)] xl:min-w-[320px]">
                        <p className="text-[11px] font-black uppercase tracking-[0.22em] text-teal-200">Admin Review Controls</p>
                        <div className="mt-4 grid gap-3 sm:grid-cols-3 xl:grid-cols-1">
                            {tabs.map((tab) => (
                                <div key={tab} className="rounded-2xl border border-white/10 bg-slate-950/20 px-4 py-3">
                                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-200">{tab}</p>
                                    <p className="mt-2 text-2xl font-black tracking-tight text-white">{summary[tab]}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <section className="rounded-[2rem] border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex flex-wrap gap-3">
                        {tabs.map((tab) => (
                            <button
                                key={tab}
                                type="button"
                                onClick={() => setActiveTab(tab)}
                                className={`rounded-2xl px-4 py-3 text-sm font-black uppercase tracking-[0.16em] transition ${
                                    activeTab === tab
                                        ? 'border border-teal-200 bg-[linear-gradient(135deg,#0f766e_0%,#14b8a6_100%)] text-white shadow-[0_12px_30px_rgba(20,184,166,0.24)]'
                                        : 'bg-slate-50 text-slate-600 hover:bg-teal-50 hover:text-teal-700'
                                }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>

                    <button
                        type="button"
                        onClick={() => loadInternships(activeTab)}
                        className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-black uppercase tracking-[0.12em] text-slate-700 transition hover:border-teal-200 hover:bg-teal-50 hover:text-teal-700"
                    >
                        <RefreshCcw className="h-4 w-4" />
                        Refresh Queue
                    </button>
                </div>
            </section>

            <section className="mt-8 rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <p className="text-xs font-black uppercase tracking-[0.28em] text-teal-600">Internship Approval Queue</p>
                        <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-900">
                            {activeTab === 'pending' ? 'Pending HR internship reviews' : `${activeTab} internship posts`}
                        </h2>
                    </div>
                    <span className="rounded-full bg-slate-100 px-4 py-2 text-xs font-black uppercase tracking-[0.16em] text-slate-700">
                        {posts.length} records
                    </span>
                </div>

                <div className="mt-6 space-y-4">
                    {loading ? (
                        <div className="flex min-h-[260px] items-center justify-center rounded-[1.75rem] border border-slate-200 bg-slate-50">
                            <Loader2 className="h-10 w-10 animate-spin text-[#14B8A6]" />
                        </div>
                    ) : posts.length === 0 ? (
                        <div className="flex min-h-[260px] flex-col items-center justify-center rounded-[1.75rem] border border-dashed border-slate-200 bg-slate-50 px-8 text-center">
                            <div className="flex h-20 w-20 items-center justify-center rounded-[2rem] bg-white text-teal-600 shadow-sm">
                                <ShieldCheck className="h-9 w-9" />
                            </div>
                            <h3 className="mt-6 text-2xl font-black tracking-tight text-slate-900">No {activeTab} internship posts right now.</h3>
                            <p className="mt-3 max-w-lg text-sm font-medium leading-7 text-slate-500">
                                New HR-created internship posts will appear here automatically for admin review before they can be listed on the public internships page.
                            </p>
                        </div>
                    ) : (
                        posts.map((post) => (
                            <article
                                key={post._id}
                                className="rounded-[1.75rem] border border-slate-200 bg-[linear-gradient(180deg,#ffffff_0%,#f8fafc_100%)] p-5 shadow-sm transition hover:border-teal-200 hover:shadow-[0_16px_40px_rgba(15,23,42,0.08)]"
                            >
                                <div className="flex flex-col gap-5 xl:flex-row xl:items-start xl:justify-between">
                                    <div className="space-y-4">
                                        <div className="flex flex-wrap items-center gap-3">
                                            <h3 className="text-2xl font-black tracking-tight text-slate-900">{post.title}</h3>
                                            <span className={`rounded-full border px-3 py-2 text-[11px] font-black uppercase tracking-[0.16em] ${statusTone[post.status] || 'bg-slate-100 text-slate-700 border-slate-200'}`}>
                                                {post.status}
                                            </span>
                                        </div>

                                        <div className="grid gap-3 text-sm font-medium text-slate-600 md:grid-cols-2">
                                            <p><span className="font-black text-slate-900">Company:</span> {post.companyName}</p>
                                            <p><span className="font-black text-slate-900">HR Owner:</span> {post.hr?.name || 'Unknown HR'}</p>
                                            <p><span className="font-black text-slate-900">Email:</span> {post.hr?.email || 'Not available'}</p>
                                            <p className="inline-flex items-center gap-2"><MapPin className="h-4 w-4 text-teal-600" />{post.location || 'Location not specified'}</p>
                                            <p><span className="font-black text-slate-900">Type:</span> {post.type}</p>
                                            <p><span className="font-black text-slate-900">Submitted:</span> {formatDate(post.createdAt)}</p>
                                            <p><span className="font-black text-slate-900">Category:</span> {post.category || 'Not specified'}</p>
                                            <p><span className="font-black text-slate-900">Deadline:</span> {formatDate(post.applicationDeadline)}</p>
                                        </div>

                                        {post.rejectionReason && (
                                            <div className="rounded-[1.25rem] border border-rose-100 bg-rose-50 p-4 text-sm font-medium text-rose-700">
                                                <span className="font-black uppercase tracking-[0.12em]">Rejection reason:</span> {post.rejectionReason}
                                            </div>
                                        )}
                                    </div>

                                    {activeTab === 'pending' && (
                                        <div className="grid gap-3 xl:w-[240px]">
                                            <button
                                                type="button"
                                                data-testid="admin-internship-approve"
                                                onClick={() => handleApprove(post._id)}
                                                disabled={processingId === post._id}
                                                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[linear-gradient(135deg,#059669_0%,#10b981_100%)] px-4 py-3 text-sm font-black uppercase tracking-[0.12em] text-white shadow-[0_10px_24px_rgba(16,185,129,0.22)] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-70"
                                            >
                                                {processingId === post._id ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                                                Approve
                                            </button>
                                            <button
                                                type="button"
                                                data-testid="admin-internship-reject"
                                                onClick={() => handleReject(post._id)}
                                                disabled={processingId === post._id}
                                                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[linear-gradient(135deg,#e11d48_0%,#f43f5e_100%)] px-4 py-3 text-sm font-black uppercase tracking-[0.12em] text-white shadow-[0_10px_24px_rgba(244,63,94,0.22)] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-70"
                                            >
                                                {processingId === post._id ? <Loader2 className="h-4 w-4 animate-spin" /> : <XCircle className="h-4 w-4" />}
                                                Reject
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </article>
                        ))
                    )}
                </div>
            </section>
        </div>
    );
}
