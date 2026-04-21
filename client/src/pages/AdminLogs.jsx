import React, { useState, useEffect, useCallback } from 'react';
import {
    getAdminLogs,
    getAdminLogStats,
} from '../services/api';
import { notifyError } from '../utils/toast';
import {
    Search,
    RefreshCcw,
    Calendar,
    User,
    Activity,
    Box,
    Clock,
    Shield,
    CheckCircle2,
    XCircle,
    ChevronLeft,
    ChevronRight,
    Terminal,
} from 'lucide-react';

const statStyles = {
    indigo: {
        iconWrap: 'bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100',
        pill: 'border-indigo-100 bg-indigo-50 text-indigo-600',
    },
    rose: {
        iconWrap: 'bg-rose-50 text-rose-600 ring-1 ring-rose-100',
        pill: 'border-rose-100 bg-rose-50 text-rose-600',
    },
    amber: {
        iconWrap: 'bg-amber-50 text-amber-600 ring-1 ring-amber-100',
        pill: 'border-amber-100 bg-amber-50 text-amber-600',
    },
    emerald: {
        iconWrap: 'bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100',
        pill: 'border-emerald-100 bg-emerald-50 text-emerald-600',
    },
};

const AdminLogs = () => {
    const [logs, setLogs] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [filters, setFilters] = useState({
        search: '',
        role: '',
        module: '',
        action: '',
        user: '',
        dateFrom: '',
        dateTo: '',
    });
    const [availableFilters, setAvailableFilters] = useState({
        roles: [],
        modules: [],
        actions: [],
        users: [],
    });
    const [pagination, setPagination] = useState({
        page: 1,
        limit: 12,
        total: 0,
        totalPages: 1,
    });

    const fetchLogs = useCallback(async (page = 1) => {
        try {
            setLoading(true);
            const { data } = await getAdminLogs({ ...filters, page, limit: pagination.limit });
            setLogs(data.items);
            setPagination(data.pagination);
            setAvailableFilters(data.filters);
        } catch (error) {
            notifyError('Could not load activity logs');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [filters, pagination.limit]);

    const fetchStats = async () => {
        try {
            const { data } = await getAdminLogStats();
            setStats(data);
        } catch (error) {
            console.error('Failed to load log stats', error);
        }
    };

    useEffect(() => {
        fetchLogs(1);
        fetchStats();
    }, [fetchLogs]);

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters((prev) => ({ ...prev, [name]: value }));
    };

    const resetFilters = () => {
        setFilters({
            search: '',
            role: '',
            module: '',
            action: '',
            user: '',
            dateFrom: '',
            dateTo: '',
        });
    };

    const handleRefresh = () => {
        setRefreshing(true);
        fetchLogs(pagination.page);
        fetchStats();
    };

    const getRoleColor = (role) => {
        switch (role?.toLowerCase()) {
            case 'admin':
                return 'bg-rose-50 text-rose-600 border-rose-200';
            case 'hr':
                return 'bg-blue-50 text-blue-600 border-blue-200';
            case 'supervisor':
                return 'bg-amber-50 text-amber-600 border-amber-200';
            case 'intern':
                return 'bg-emerald-50 text-emerald-600 border-emerald-200';
            default:
                return 'bg-slate-50 text-slate-500 border-slate-200';
        }
    };

    const getStatusIcon = (status) => {
        if (status?.toLowerCase() === 'failed') {
            return <XCircle className="h-4 w-4 text-rose-500" />;
        }
        return <CheckCircle2 className="h-4 w-4 text-emerald-500" />;
    };

    const statsList = [
        { label: 'Logs Today', value: stats?.logsToday || 0, icon: Calendar, color: 'indigo' },
        { label: 'Auth Events', value: stats?.authEvents || 0, icon: Shield, color: 'rose' },
        { label: 'Internship Actions', value: stats?.internshipActions || 0, icon: Box, color: 'amber' },
        { label: 'Blog Actions', value: stats?.blogActions || 0, icon: Activity, color: 'emerald' },
    ];

    return (
        <div className="w-full animate-in fade-in duration-700 font-manrope">
            <div className="mb-10 grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_320px]">
                <div className="rounded-[36px] border border-white/70 bg-white/80 px-8 py-9 shadow-[0_20px_50px_rgba(15,23,42,0.06)] backdrop-blur-sm">
                    <div className="mb-5 h-1.5 w-20 rounded-full bg-gradient-to-r from-teal-500 to-emerald-300" />
                    <div className="flex items-start justify-between gap-6">
                        <div>
                            <p className="mb-3 text-[10px] font-black uppercase tracking-[0.32em] text-teal-600">System Activity</p>
                            <h1 className="text-[42px] font-black leading-none tracking-tighter text-slate-950 uppercase">Activity Logs</h1>
                            <p className="mt-4 max-w-2xl text-sm font-medium leading-7 text-slate-500">
                                Review recent logins, updates, approvals, and other actions across the platform.
                            </p>
                        </div>
                        <div className="hidden h-16 w-16 items-center justify-center rounded-[22px] bg-teal-50 text-teal-600 shadow-inner ring-1 ring-teal-100 md:flex">
                            <Terminal className="h-8 w-8" />
                        </div>
                    </div>
                </div>

                <div className="rounded-[36px] border border-slate-200/80 bg-[linear-gradient(135deg,rgba(15,23,42,0.98),rgba(30,41,59,0.96))] px-8 py-8 text-white shadow-[0_24px_60px_rgba(15,23,42,0.22)]">
                    <p className="text-[10px] font-black uppercase tracking-[0.32em] text-teal-300">Live View</p>
                    <h2 className="mt-4 text-2xl font-black uppercase tracking-tight">Recent System Logs</h2>
                    <p className="mt-4 text-sm font-medium leading-7 text-slate-300">
                        Filter records, check who did what, and keep the admin area easy to monitor.
                    </p>
                    <button
                        onClick={handleRefresh}
                        disabled={refreshing}
                        className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-teal-500 px-5 py-3 text-[10px] font-black uppercase tracking-[0.18em] text-white shadow-[0_16px_28px_rgba(20,184,166,0.24)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-teal-600 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        <RefreshCcw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
                        Refresh
                    </button>
                </div>
            </div>

            <div className="mb-8 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
                {statsList.map((stat) => {
                    const Icon = stat.icon;
                    const style = statStyles[stat.color];

                    return (
                        <div
                            key={stat.label}
                            className="group relative overflow-hidden rounded-[28px] border border-slate-200/70 bg-white/90 p-6 shadow-[0_18px_40px_rgba(15,23,42,0.06)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_26px_55px_rgba(15,23,42,0.1)]"
                        >
                            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-teal-500 via-emerald-300 to-transparent opacity-80" />
                            <div className="mb-6 flex items-start justify-between gap-4">
                                <div className={`flex h-14 w-14 items-center justify-center rounded-[18px] shadow-inner transition-all duration-300 group-hover:scale-105 ${style.iconWrap}`}>
                                    <Icon className="h-5 w-5" />
                                </div>
                                <div className={`rounded-full border px-3 py-1 text-[9px] font-black uppercase tracking-[0.18em] shadow-sm ${style.pill}`}>
                                    Live
                                </div>
                            </div>
                            <p className="mb-2 text-[10px] font-black uppercase tracking-[0.24em] text-slate-400">{stat.label}</p>
                            <h3 className="text-[2rem] font-black leading-none tracking-tighter text-slate-950 uppercase">{stat.value}</h3>
                        </div>
                    );
                })}
            </div>

            <div className="mb-8 rounded-[32px] border border-slate-200/70 bg-white/90 p-5 shadow-[0_18px_40px_rgba(15,23,42,0.06)]">
                <div className="flex flex-col gap-4 lg:flex-row">
                    <div className="relative flex-1">
                        <Search className="absolute left-5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            name="search"
                            value={filters.search}
                            onChange={handleFilterChange}
                            placeholder="Search actions or details..."
                            className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-4 pl-14 pr-5 text-sm font-semibold text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-teal-300 focus:bg-white focus:ring-4 focus:ring-teal-500/10"
                        />
                    </div>

                    <div className="flex flex-col gap-4 sm:flex-row">
                        <select
                            name="role"
                            value={filters.role}
                            onChange={handleFilterChange}
                            className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 text-sm font-semibold text-slate-700 outline-none transition-all focus:border-teal-300 focus:bg-white focus:ring-4 focus:ring-teal-500/10"
                        >
                            <option value="">All roles</option>
                            {availableFilters.roles.map((role) => (
                                <option key={role} value={role}>{role.toUpperCase()}</option>
                            ))}
                        </select>

                        <select
                            name="module"
                            value={filters.module}
                            onChange={handleFilterChange}
                            className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 text-sm font-semibold text-slate-700 outline-none transition-all focus:border-teal-300 focus:bg-white focus:ring-4 focus:ring-teal-500/10"
                        >
                            <option value="">All modules</option>
                            {availableFilters.modules.map((module) => (
                                <option key={module} value={module}>{module.toUpperCase()}</option>
                            ))}
                        </select>

                        <button
                            onClick={resetFilters}
                            title="Clear filters"
                            className="inline-flex items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 text-slate-500 transition-all hover:border-teal-200 hover:bg-teal-50 hover:text-teal-600"
                        >
                            <RefreshCcw className="h-4 w-4" />
                        </button>
                    </div>
                </div>
            </div>

            <div className="overflow-hidden rounded-[36px] border border-slate-200/70 bg-white/90 shadow-[0_18px_45px_rgba(15,23,42,0.06)] ring-1 ring-white/60">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="border-b border-slate-100 bg-slate-50/90 text-[10px] font-black uppercase tracking-[0.24em] text-slate-400">
                            <tr>
                                <th className="px-8 py-5">User</th>
                                <th className="px-8 py-5">Action</th>
                                <th className="px-8 py-5">Module</th>
                                <th className="px-8 py-5">Details</th>
                                <th className="px-8 py-5">Time</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100/80">
                            {loading ? (
                                Array.from({ length: 5 }).map((_, index) => (
                                    <tr key={index} className="animate-pulse bg-white">
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-4">
                                                <div className="h-10 w-10 rounded-2xl bg-slate-100" />
                                                <div className="space-y-2">
                                                    <div className="h-4 w-24 rounded-full bg-slate-100" />
                                                    <div className="h-5 w-16 rounded-full bg-slate-100" />
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6"><div className="h-4 w-28 rounded-full bg-slate-100" /></td>
                                        <td className="px-8 py-6"><div className="h-4 w-20 rounded-full bg-slate-100" /></td>
                                        <td className="px-8 py-6">
                                            <div className="space-y-2">
                                                <div className="h-4 w-72 rounded-full bg-slate-100" />
                                                <div className="h-4 w-40 rounded-full bg-slate-100" />
                                            </div>
                                        </td>
                                        <td className="px-8 py-6"><div className="h-4 w-28 rounded-full bg-slate-100" /></td>
                                    </tr>
                                ))
                            ) : logs.length > 0 ? (
                                logs.map((log, index) => (
                                    <tr key={log._id} className={`transition-all duration-200 hover:bg-teal-50/35 ${index % 2 === 0 ? 'bg-white' : 'bg-slate-50/30'}`}>
                                        <td className="px-8 py-6 align-top">
                                            <div className="flex items-center gap-4">
                                                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-500 shadow-inner">
                                                    <User className="h-4 w-4" />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-black text-slate-950">{log.userName}</p>
                                                    <span className={`mt-2 inline-flex rounded-full border px-3 py-1 text-[9px] font-black uppercase tracking-[0.18em] ${getRoleColor(log.userRole)}`}>
                                                        {log.userRole}
                                                    </span>
                                                </div>
                                            </div>
                                        </td>

                                        <td className="px-8 py-6 align-top">
                                            <div className="flex items-center gap-2 text-sm font-black uppercase tracking-[0.08em] text-slate-700">
                                                {getStatusIcon(log.status)}
                                                {log.action.replace(/_/g, ' ')}
                                            </div>
                                        </td>

                                        <td className="px-8 py-6 align-top">
                                            <span className="inline-flex rounded-full border border-teal-100 bg-teal-50 px-3 py-1 text-[10px] font-black uppercase tracking-[0.16em] text-teal-700">
                                                {log.module}
                                            </span>
                                        </td>

                                        <td className="px-8 py-6 align-top">
                                            <p className="max-w-md text-sm font-medium leading-7 text-slate-600" title={log.description}>
                                                {log.description}
                                            </p>
                                            {log.targetLabel && (
                                                <span className="mt-1 block truncate text-[11px] font-semibold italic text-slate-400">
                                                    Related to: {log.targetLabel}
                                                </span>
                                            )}
                                        </td>

                                        <td className="px-8 py-6 align-top whitespace-nowrap">
                                            <div className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500">
                                                <Clock className="h-3.5 w-3.5" />
                                                {new Date(log.createdAt).toLocaleString(undefined, {
                                                    month: 'short',
                                                    day: 'numeric',
                                                    hour: '2-digit',
                                                    minute: '2-digit',
                                                })}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="px-8 py-20 text-center">
                                        <div className="flex flex-col items-center gap-4">
                                            <div className="flex h-20 w-20 items-center justify-center rounded-[28px] bg-teal-50 shadow-inner ring-1 ring-teal-100">
                                                <RefreshCcw className="h-8 w-8 text-teal-400" />
                                            </div>
                                            <p className="text-xs font-black uppercase tracking-[0.28em] text-slate-500">No activity logs found</p>
                                            <p className="max-w-md text-sm font-medium leading-7 text-slate-400">
                                                Try changing your search or filters.
                                            </p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="flex flex-col gap-4 border-t border-slate-100 bg-[linear-gradient(180deg,rgba(248,250,252,0.95),rgba(255,255,255,0.7))] px-8 py-6 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm font-medium text-slate-500">
                        Showing <span className="font-black text-slate-900">{logs.length}</span> of <span className="font-black text-slate-900">{pagination.total}</span> logs
                    </p>

                    <div className="flex items-center gap-3">
                        <button
                            disabled={!pagination.hasPrevPage || loading}
                            onClick={() => fetchLogs(pagination.page - 1)}
                            className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-500 shadow-sm transition-all hover:border-teal-200 hover:bg-teal-50 hover:text-teal-600 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <ChevronLeft className="h-5 w-5" />
                        </button>

                        <span className="text-sm font-black text-slate-700">
                            Page {pagination.page} of {pagination.totalPages}
                        </span>

                        <button
                            disabled={!pagination.hasNextPage || loading}
                            onClick={() => fetchLogs(pagination.page + 1)}
                            className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-500 shadow-sm transition-all hover:border-teal-200 hover:bg-teal-50 hover:text-teal-600 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <ChevronRight className="h-5 w-5" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminLogs;
