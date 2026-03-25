import React, { useEffect, useMemo, useState } from 'react';
import { Activity, Loader2, RefreshCcw, Search, ShieldCheck } from 'lucide-react';
import { getAdminLogs, getAdminLogStats } from '../services/api';
import { notifyError } from '../utils/toast';

const LIMIT = 12;

const statusTone = {
    success: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    approved: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    rejected: 'bg-rose-50 text-rose-700 border-rose-100',
    failed: 'bg-rose-50 text-rose-700 border-rose-100',
    pending: 'bg-amber-50 text-amber-700 border-amber-100',
};

const moduleTone = {
    auth: 'bg-sky-50 text-sky-700 border-sky-100',
    internships: 'bg-teal-50 text-teal-700 border-teal-100',
    blogs: 'bg-violet-50 text-violet-700 border-violet-100',
    profile: 'bg-cyan-50 text-cyan-700 border-cyan-100',
    feedback: 'bg-orange-50 text-orange-700 border-orange-100',
    assessments: 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-100',
    admin: 'bg-slate-100 text-slate-700 border-slate-200',
};

const formatTimestamp = (value) => {
    if (!value) return 'Not available';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'Not available';
    return date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
    });
};

const formatRelative = (value) => {
    if (!value) return '';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';

    const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
    if (seconds < 60) return `${seconds}s ago`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
};

export default function AdminLogs() {
    const [stats, setStats] = useState({
        logsToday: 0,
        internshipActions: 0,
        blogActions: 0,
        authEvents: 0,
    });
    const [filters, setFilters] = useState({
        search: '',
        role: '',
        module: '',
        action: '',
        user: '',
        dateFrom: '',
        dateTo: '',
    });
    const [filterOptions, setFilterOptions] = useState({
        roles: [],
        modules: [],
        actions: [],
        users: [],
    });
    const [logs, setLogs] = useState([]);
    const [pagination, setPagination] = useState({
        page: 1,
        totalPages: 1,
        total: 0,
        hasNextPage: false,
        hasPrevPage: false,
    });
    const [loading, setLoading] = useState(true);

    const loadLogs = async (page = pagination.page, nextFilters = filters) => {
        setLoading(true);
        try {
            const [statsRes, logsRes] = await Promise.all([
                getAdminLogStats(),
                getAdminLogs({
                    page,
                    limit: LIMIT,
                    ...nextFilters,
                }),
            ]);

            setStats(statsRes.data || {});
            setLogs(logsRes.data?.items || []);
            setPagination(logsRes.data?.pagination || { page: 1, totalPages: 1, total: 0, hasNextPage: false, hasPrevPage: false });
            setFilterOptions(logsRes.data?.filters || { roles: [], modules: [], actions: [], users: [] });
        } catch (error) {
            notifyError(error.response?.data?.message || 'Unable to load admin logs.', 'Logs load failed');
            setLogs([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadLogs(1, filters);
    }, []);

    const statCards = useMemo(
        () => [
            { label: 'Logs Today', value: stats.logsToday || 0, tone: 'bg-cyan-50 text-cyan-700' },
            { label: 'Internship Actions', value: stats.internshipActions || 0, tone: 'bg-teal-50 text-teal-700' },
            { label: 'Blog Actions', value: stats.blogActions || 0, tone: 'bg-violet-50 text-violet-700' },
            { label: 'Auth Events', value: stats.authEvents || 0, tone: 'bg-slate-100 text-slate-700' },
        ],
        [stats],
    );

    const updateFilter = (name, value) => {
        setFilters((current) => ({
            ...current,
            [name]: value,
        }));
    };

    const handleApplyFilters = async () => {
        await loadLogs(1, filters);
    };

    const handlePageChange = async (nextPage) => {
        if (nextPage < 1 || nextPage > pagination.totalPages) return;
        await loadLogs(nextPage, filters);
    };

    const clearFilters = async () => {
        const reset = {
            search: '',
            role: '',
            module: '',
            action: '',
            user: '',
            dateFrom: '',
            dateTo: '',
        };
        setFilters(reset);
        await loadLogs(1, reset);
    };

    return (
        <div className="w-full animate-in fade-in duration-700">
            <div className="mb-10 rounded-[2.5rem] border border-slate-200 bg-[linear-gradient(135deg,#0f172a_0%,#12324a_52%,#14b8a6_100%)] px-8 py-10 text-white shadow-[0_24px_80px_rgba(15,23,42,0.18)]">
                <div className="flex flex-col gap-8 xl:flex-row xl:items-end xl:justify-between">
                    <div className="max-w-3xl">
                        <p className="text-xs font-black uppercase tracking-[0.32em] text-teal-200">System Audit Trail</p>
                        <h1 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl">Review real platform activity with exact timestamps.</h1>
                        <p className="mt-5 max-w-2xl text-sm font-medium leading-7 text-slate-200">
                            This audit view records meaningful actions across authentication, profiles, internships, blogs, feedback, assessments, and admin management.
                        </p>
                    </div>

                    <div className="rounded-[1.75rem] border border-white/10 bg-white/10 p-5 backdrop-blur-md shadow-[0_20px_45px_rgba(0,0,0,0.15)] xl:min-w-[320px]">
                        <p className="text-[11px] font-black uppercase tracking-[0.22em] text-teal-200">Log Coverage</p>
                        <p className="mt-4 text-2xl font-black tracking-tight">Admin-only monitoring</p>
                        <p className="mt-3 text-sm font-medium leading-6 text-slate-200">
                            Each entry includes actor, role, module, action, result, entity details, and the exact date and time it occurred.
                        </p>
                    </div>
                </div>
            </div>

            <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
                {statCards.map((metric) => (
                    <div key={metric.label} className="rounded-[1.75rem] border border-slate-200 bg-[linear-gradient(180deg,#ffffff_0%,#f8fafc_100%)] p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-[0_18px_45px_rgba(15,23,42,0.08)]">
                        <div className={`inline-flex rounded-2xl px-4 py-2 text-[11px] font-black uppercase tracking-[0.22em] ${metric.tone}`}>
                            {metric.label}
                        </div>
                        <p className="mt-5 text-4xl font-black tracking-tight text-slate-900">{metric.value}</p>
                    </div>
                ))}
            </section>

            <section className="mt-8 rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <div className="flex flex-col gap-4 xl:flex-row xl:items-end">
                    <div className="grid flex-1 grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
                        <label className="flex flex-col gap-2 xl:col-span-2">
                            <span className="text-xs font-black uppercase tracking-[0.22em] text-slate-500">Search</span>
                            <div className="relative">
                                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="text"
                                    value={filters.search}
                                    onChange={(event) => updateFilter('search', event.target.value)}
                                    placeholder="Search by user, action, module, description, or record..."
                                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-11 py-3 text-sm font-semibold text-slate-700 outline-none transition focus:border-teal-400 focus:bg-white"
                                />
                            </div>
                        </label>

                        <SelectField label="Role" value={filters.role} onChange={(value) => updateFilter('role', value)} options={filterOptions.roles} placeholder="All Roles" />
                        <SelectField label="Module" value={filters.module} onChange={(value) => updateFilter('module', value)} options={filterOptions.modules} placeholder="All Modules" />
                        <SelectField label="Action" value={filters.action} onChange={(value) => updateFilter('action', value)} options={filterOptions.actions} placeholder="All Actions" />
                        <SelectField label="User" value={filters.user} onChange={(value) => updateFilter('user', value)} options={filterOptions.users} placeholder="All Users" />

                        <label className="flex flex-col gap-2">
                            <span className="text-xs font-black uppercase tracking-[0.22em] text-slate-500">From Date</span>
                            <input
                                type="date"
                                value={filters.dateFrom}
                                onChange={(event) => updateFilter('dateFrom', event.target.value)}
                                className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 outline-none transition focus:border-teal-400 focus:bg-white"
                            />
                        </label>

                        <label className="flex flex-col gap-2">
                            <span className="text-xs font-black uppercase tracking-[0.22em] text-slate-500">To Date</span>
                            <input
                                type="date"
                                value={filters.dateTo}
                                onChange={(event) => updateFilter('dateTo', event.target.value)}
                                className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 outline-none transition focus:border-teal-400 focus:bg-white"
                            />
                        </label>
                    </div>

                    <div className="flex flex-wrap gap-3">
                        <button
                            type="button"
                            onClick={handleApplyFilters}
                            className="inline-flex h-[50px] items-center justify-center rounded-2xl bg-[#0F172A] px-6 text-sm font-black uppercase tracking-[0.16em] text-white transition hover:bg-[#14B8A6] hover:text-slate-900"
                        >
                            Apply Filters
                        </button>
                        <button
                            type="button"
                            onClick={clearFilters}
                            className="inline-flex h-[50px] items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 text-sm font-black uppercase tracking-[0.16em] text-slate-700 transition hover:border-teal-200 hover:bg-teal-50 hover:text-teal-700"
                        >
                            Clear
                        </button>
                        <button
                            type="button"
                            onClick={() => loadLogs(pagination.page, filters)}
                            className="inline-flex h-[50px] items-center justify-center rounded-2xl border border-slate-200 bg-white px-5 text-sm font-black uppercase tracking-[0.12em] text-slate-700 transition hover:border-teal-200 hover:bg-teal-50 hover:text-teal-700"
                        >
                            <RefreshCcw className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            </section>

            <section className="mt-8 rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <p className="text-xs font-black uppercase tracking-[0.28em] text-teal-600">Logs Explorer</p>
                        <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-900">Latest system activity</h2>
                    </div>
                    <span className="rounded-full bg-slate-100 px-4 py-2 text-xs font-black uppercase tracking-[0.16em] text-slate-700">
                        {pagination.total || 0} records
                    </span>
                </div>

                <div className="mt-6 overflow-x-auto">
                    {loading ? (
                        <div className="flex min-h-[320px] items-center justify-center rounded-[1.75rem] border border-slate-200 bg-slate-50">
                            <Loader2 className="h-10 w-10 animate-spin text-[#14B8A6]" />
                        </div>
                    ) : logs.length === 0 ? (
                        <div className="flex min-h-[320px] flex-col items-center justify-center rounded-[1.75rem] border border-dashed border-slate-200 bg-slate-50 px-8 text-center">
                            <div className="flex h-20 w-20 items-center justify-center rounded-[2rem] bg-white text-teal-600 shadow-sm">
                                <ShieldCheck className="h-9 w-9" />
                            </div>
                            <h3 className="mt-6 text-2xl font-black tracking-tight text-slate-900">No logs match the current filters.</h3>
                            <p className="mt-3 max-w-lg text-sm font-medium leading-7 text-slate-500">
                                Try adjusting your filters or search query to explore a broader slice of system activity.
                            </p>
                        </div>
                    ) : (
                        <table className="min-w-full text-left">
                            <thead className="border-b border-slate-100 bg-slate-50/90 text-[10px] font-black uppercase tracking-[0.24em] text-slate-400">
                                <tr>
                                    <th className="px-5 py-4">Actor</th>
                                    <th className="px-5 py-4">Action</th>
                                    <th className="px-5 py-4">Module</th>
                                    <th className="px-5 py-4">Description</th>
                                    <th className="px-5 py-4">Target</th>
                                    <th className="px-5 py-4">Status</th>
                                    <th className="px-5 py-4">Timestamp</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100/80">
                                {logs.map((log, index) => (
                                    <tr key={log.id} className={`transition-all duration-200 hover:bg-teal-50/30 ${index % 2 === 0 ? 'bg-white' : 'bg-slate-50/35'}`}>
                                        <td className="px-5 py-5 align-top">
                                            <div>
                                                <p className="text-sm font-black text-slate-900">{log.userName}</p>
                                                <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">{log.userRole}</p>
                                            </div>
                                        </td>
                                        <td className="px-5 py-5 align-top">
                                            <span className="rounded-full border border-slate-200 bg-white px-3 py-2 text-[11px] font-black uppercase tracking-[0.14em] text-slate-700">
                                                {log.action}
                                            </span>
                                        </td>
                                        <td className="px-5 py-5 align-top">
                                            <span className={`rounded-full border px-3 py-2 text-[11px] font-black uppercase tracking-[0.14em] ${moduleTone[log.module] || 'bg-slate-100 text-slate-700 border-slate-200'}`}>
                                                {log.module}
                                            </span>
                                        </td>
                                        <td className="px-5 py-5 align-top">
                                            <div className="max-w-[360px]">
                                                <p className="text-sm font-medium leading-6 text-slate-700">{log.description}</p>
                                                {(log.ipAddress || log.userAgent) && (
                                                    <p className="mt-2 text-[11px] font-medium leading-5 text-slate-400">
                                                        {log.ipAddress ? `IP: ${log.ipAddress}` : ''}
                                                        {log.ipAddress && log.userAgent ? ' | ' : ''}
                                                        {log.userAgent ? `${log.userAgent.slice(0, 70)}${log.userAgent.length > 70 ? '...' : ''}` : ''}
                                                    </p>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-5 py-5 align-top">
                                            <div className="max-w-[220px]">
                                                <p className="text-sm font-black text-slate-900">{log.targetLabel || 'No target label'}</p>
                                                {log.targetType && (
                                                    <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">{log.targetType}</p>
                                                )}
                                                {log.targetId && (
                                                    <p className="mt-2 break-all text-[11px] font-medium text-slate-400">{log.targetId}</p>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-5 py-5 align-top">
                                            <span className={`rounded-full border px-3 py-2 text-[11px] font-black uppercase tracking-[0.14em] ${statusTone[log.status] || 'bg-slate-100 text-slate-700 border-slate-200'}`}>
                                                {log.status}
                                            </span>
                                        </td>
                                        <td className="px-5 py-5 align-top">
                                            <p className="text-sm font-black text-slate-900">{formatTimestamp(log.createdAt)}</p>
                                            <p className="mt-1 text-[11px] font-medium uppercase tracking-[0.14em] text-slate-400">{formatRelative(log.createdAt)}</p>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

                <div className="mt-6 flex items-center justify-between gap-4 border-t border-slate-100 pt-5">
                    <p className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-400">
                        Page {pagination.page || 1} of {pagination.totalPages || 1}
                    </p>
                    <div className="flex gap-3">
                        <button
                            type="button"
                            onClick={() => handlePageChange((pagination.page || 1) - 1)}
                            disabled={!pagination.hasPrevPage}
                            className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-[11px] font-black uppercase tracking-[0.16em] text-slate-700 transition hover:border-teal-200 hover:bg-teal-50 hover:text-teal-700 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Prev
                        </button>
                        <button
                            type="button"
                            onClick={() => handlePageChange((pagination.page || 1) + 1)}
                            disabled={!pagination.hasNextPage}
                            className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-[11px] font-black uppercase tracking-[0.16em] text-slate-700 transition hover:border-teal-200 hover:bg-teal-50 hover:text-teal-700 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Next
                        </button>
                    </div>
                </div>
            </section>
        </div>
    );
}

const SelectField = ({ label, value, onChange, options = [], placeholder }) => (
    <label className="flex flex-col gap-2">
        <span className="text-xs font-black uppercase tracking-[0.22em] text-slate-500">{label}</span>
        <select
            value={value}
            onChange={(event) => onChange(event.target.value)}
            className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 outline-none transition focus:border-teal-400 focus:bg-white"
        >
            <option value="">{placeholder}</option>
            {options.map((option) => (
                <option key={option} value={option}>
                    {option}
                </option>
            ))}
        </select>
    </label>
);
