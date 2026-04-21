import React from 'react';
import { useDashboardData } from '../hooks/useDashboardData';
import { generateDashboardPDF } from '../utils/pdfGenerator';
import { useAdminPreferences } from '../context/AdminPreferencesContext';
import { useLanguage } from '../context/LanguageContext';

const AdminDashboard = () => {
    const { loading, stats, pendingApprovals, notifications, issues, actions } = useDashboardData();
    const { preferences } = useAdminPreferences();
    const { t } = useLanguage();

    const widgetVisibility = Object.fromEntries((preferences?.dashboardCards || []).map((card) => [card.id, card.visible !== false]));
    const visibleWidgets = (preferences?.dashboardOrder || ['summary', 'pendingApprovals', 'alerts', 'rejected'])
        .filter((widgetId) => widgetVisibility[widgetId] !== false);

    const localizedLabels = {
        users: t('admin.dashboard.summary.totalUsers'),
        interns: t('admin.dashboard.summary.internAccounts'),
        articles: t('admin.dashboard.summary.totalArticles'),
        pending: t('admin.dashboard.summary.pendingReview'),
    };

    const renderSummary = () => (
        <div key="summary" className="mb-12 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
            {stats.map((item) => (
                <div key={item.id} className="group relative overflow-hidden rounded-[28px] border border-slate-200/70 bg-white/90 p-7 shadow-[0_18px_40px_rgba(15,23,42,0.06)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_26px_55px_rgba(15,23,42,0.1)]">
                    <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-teal-500 via-emerald-300 to-transparent opacity-80" />
                    <div className="mb-6 flex items-start justify-between">
                        <div className="flex h-14 w-14 items-center justify-center rounded-[18px] bg-teal-50 text-teal-600 shadow-inner ring-1 ring-teal-100 transition-all duration-300 group-hover:scale-105 group-hover:bg-teal-500 group-hover:text-white">
                            <span className="material-symbols-outlined text-[22px]">{item.icon}</span>
                        </div>
                        <div className="rounded-full border border-teal-100 bg-teal-50 px-3 py-1 text-[9px] font-black uppercase tracking-[0.18em] text-teal-600 shadow-sm">
                            {item.trend}
                        </div>
                    </div>
                    <p className="mb-2 text-[10px] font-black uppercase tracking-[0.24em] text-slate-400">{localizedLabels[item.id] || item.label}</p>
                    <h3 className="text-[2rem] font-black leading-none tracking-tighter text-slate-950 uppercase">{item.value}</h3>
                </div>
            ))}
        </div>
    );

    const renderPendingApprovals = () => (
        <div key="pendingApprovals" className="mb-12 overflow-hidden rounded-[36px] border border-slate-200/70 bg-white/90 shadow-[0_18px_45px_rgba(15,23,42,0.06)] ring-1 ring-white/60">
            <div className="flex flex-col gap-5 border-b border-slate-100 bg-[linear-gradient(180deg,rgba(248,250,252,0.95),rgba(255,255,255,0.7))] px-8 py-7 lg:flex-row lg:items-center lg:justify-between">
                <div>
                    <p className="mb-2 text-[10px] font-black uppercase tracking-[0.28em] text-teal-600">Blog Review</p>
                    <h4 className="text-2xl font-black uppercase tracking-tighter text-slate-950">{t('admin.dashboard.section.pending')} ({pendingApprovals.length})</h4>
                </div>
                <button
                    onClick={() => generateDashboardPDF(stats, pendingApprovals, issues)}
                    className="inline-flex items-center justify-center rounded-2xl bg-teal-500 px-6 py-3 text-[10px] font-black uppercase tracking-[0.18em] text-white shadow-[0_16px_28px_rgba(20,184,166,0.24)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-teal-600 active:translate-y-0"
                >
                    {t('admin.dashboard.section.download')}
                </button>
            </div>
            <div className="overflow-x-auto">
                {pendingApprovals.length > 0 ? (
                    <table className="w-full text-left">
                        <thead className="border-b border-slate-100 bg-slate-50/90 text-[10px] font-black uppercase tracking-[0.24em] text-slate-400">
                            <tr>
                                <th className="px-8 py-5">Article</th>
                                <th className="px-8 py-5">Submitted</th>
                                <th className="px-8 py-5 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100/80">
                            {pendingApprovals.map((post, index) => (
                                <tr key={post.id} className={`group transition-all duration-200 hover:bg-teal-50/40 ${index % 2 === 0 ? 'bg-white' : 'bg-slate-50/35'}`}>
                                    <td className="px-8 py-6">
                                        <div className="flex items-center gap-5">
                                            <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl border border-slate-100 bg-white p-2 shadow-sm transition-all duration-300 group-hover:shadow-md">
                                                <img src={post.logo} alt={post.company} className="h-full w-full object-contain" />
                                            </div>
                                            <div>
                                                <p className="text-[13px] font-black leading-tight uppercase tracking-tight text-slate-950">{post.title}</p>
                                                <p className="mt-1 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 opacity-70">{post.company}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className="flex flex-col gap-2">
                                            <span className="text-[11px] font-black uppercase tracking-tight text-slate-500 italic opacity-80">{post.date}</span>
                                            <span className="inline-flex w-fit rounded-full border border-amber-100 bg-amber-50 px-3 py-1 text-[9px] font-black uppercase tracking-[0.18em] text-amber-600">
                                                Pending
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6 text-right">
                                        <div className="flex justify-end gap-3">
                                            <button
                                                onClick={() => actions.approvePost(post.id)}
                                                className="inline-flex items-center gap-2 rounded-xl bg-teal-500 px-5 py-3 text-[9px] font-black uppercase tracking-[0.18em] text-white shadow-[0_14px_24px_rgba(20,184,166,0.18)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-teal-600 active:translate-y-0"
                                            >
                                                <span className="material-symbols-outlined text-[16px]">check</span>
                                                Approve
                                            </button>
                                            <button
                                                onClick={() => actions.rejectPost(post.id)}
                                                className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-white px-5 py-3 text-[9px] font-black uppercase tracking-[0.18em] text-rose-500 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-rose-50 hover:text-rose-600 active:translate-y-0"
                                            >
                                                <span className="material-symbols-outlined text-[16px]">close</span>
                                                Reject
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                ) : (
                    <div className="flex flex-col items-center gap-4 px-8 py-20 text-center">
                        <div className="flex h-20 w-20 items-center justify-center rounded-[28px] bg-teal-50 shadow-inner ring-1 ring-teal-100">
                            <span className="material-symbols-outlined text-[40px] text-teal-400">task_alt</span>
                        </div>
                        <p className="text-xs font-black uppercase tracking-[0.28em] text-slate-500">{t('admin.dashboard.empty.pending')}</p>
                        <p className="max-w-md text-sm font-medium leading-7 text-slate-400">New blog posts will appear here when they need approval.</p>
                    </div>
                )}
            </div>
        </div>
    );

    const renderAlerts = () => (
        <div key="alerts" className="min-h-[320px] rounded-[36px] border border-slate-200/70 bg-white/90 p-8 shadow-[0_18px_45px_rgba(15,23,42,0.06)] transition-all duration-300 hover:shadow-[0_26px_55px_rgba(15,23,42,0.08)]">
            <div className="mb-8 flex items-center justify-between">
                <div>
                    <p className="mb-2 text-[10px] font-black uppercase tracking-[0.28em] text-teal-600">{t('admin.dashboard.section.alerts')}</p>
                    <h4 className="mb-1 text-2xl font-black uppercase tracking-tighter leading-none text-slate-950">{t('admin.dashboard.section.alerts')}</h4>
                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 opacity-60">{t('admin.dashboard.section.alertsSubtitle')}</p>
                </div>
                <span className="rounded-full bg-orange-50 px-4 py-2 text-[9px] font-black uppercase tracking-[0.18em] text-orange-600 ring-1 ring-orange-100 shadow-sm">{notifications.length} Pending</span>
            </div>
            <div className="space-y-4">
                {notifications.length > 0 ? notifications.map((notification) => (
                    <div key={notification.id} className="relative flex gap-5 overflow-hidden rounded-[28px] border border-slate-100 bg-slate-50/70 p-5 transition-all duration-300 hover:-translate-y-0.5 hover:bg-white hover:shadow-md">
                        <div className="absolute left-0 top-0 h-full w-1.5 bg-orange-400"></div>
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/50 bg-orange-50 text-orange-500 shadow-inner">
                            <span className="material-symbols-outlined text-[24px] filled-icon">notification_important</span>
                        </div>
                        <div className="flex-1">
                            <div className="mb-1 flex items-start justify-between gap-4">
                                <h5 className="text-[13px] font-black uppercase tracking-tight italic text-slate-950">{notification.title}</h5>
                                <span className="text-[9px] font-black uppercase tracking-widest text-slate-300">{notification.time}</span>
                            </div>
                            <p className="text-[11px] font-bold text-slate-400">{notification.desc}</p>
                        </div>
                    </div>
                )) : (
                    <div className="flex h-full flex-col items-center justify-center rounded-[28px] border border-dashed border-slate-200 bg-slate-50/70 px-6 py-16 text-center">
                        <span className="material-symbols-outlined mb-4 text-[48px] text-slate-300">notifications_off</span>
                        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">{t('admin.dashboard.empty.alerts')}</p>
                        <p className="mt-3 max-w-sm text-sm font-medium leading-7 text-slate-400">New alerts will appear here when something needs attention.</p>
                    </div>
                )}
            </div>
        </div>
    );

    const renderRejected = () => (
        <div key="rejected" className="relative overflow-hidden rounded-[36px] border border-slate-800 bg-[linear-gradient(140deg,rgba(15,23,42,1),rgba(30,41,59,0.98))] p-8 shadow-[0_28px_60px_rgba(15,23,42,0.28)] transition-all duration-300 hover:shadow-[0_34px_70px_rgba(15,23,42,0.34)]">
            <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-rose-500/10 blur-3xl" />
            <div className="relative z-10 flex h-full flex-col">
                <p className="mb-2 text-[10px] font-black uppercase tracking-[0.28em] text-rose-300">{t('admin.dashboard.section.rejected')}</p>
                <h4 className="mb-2 text-2xl font-black uppercase tracking-tighter leading-none text-white">{t('admin.dashboard.section.rejected')}</h4>
                <p className="mb-8 text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">{t('admin.dashboard.section.rejectedSubtitle')}</p>
                <div className="flex-1 space-y-4">
                    {issues.length > 0 ? issues.map((issue) => (
                        <div key={issue.id} className="rounded-[26px] border border-white/10 bg-white/5 p-5 backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/10">
                            <div className="mb-3 flex items-center justify-between gap-4">
                                <p className="rounded-full bg-rose-500/10 px-3 py-1 text-[10px] font-black uppercase tracking-[0.16em] text-rose-300 ring-1 ring-rose-400/20">{issue.type}</p>
                                <span className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-500">{issue.time}</span>
                            </div>
                            <p className="text-sm font-bold leading-7 text-white">{issue.detail}</p>
                        </div>
                    )) : (
                        <div className="flex h-full flex-col items-center justify-center rounded-[28px] border border-white/10 bg-white/5 p-8 text-center">
                            <span className="material-symbols-outlined mb-4 text-[42px] text-slate-500">verified</span>
                            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">{t('admin.dashboard.empty.rejected')}</p>
                            <p className="mt-3 max-w-sm text-sm font-medium leading-7 text-slate-400">Rejected or flagged content will appear here when needed.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );

    const renderedSections = [];
    const widgetRenderers = {
        summary: renderSummary,
        pendingApprovals: renderPendingApprovals,
        alerts: renderAlerts,
        rejected: renderRejected,
    };

    visibleWidgets.forEach((widgetId, index) => {
        if (widgetId === 'alerts') {
            const nextWidgetId = visibleWidgets[index + 1];
            if (nextWidgetId === 'rejected') {
                renderedSections.push(
                    <div key="alerts-rejected-row" className="grid grid-cols-1 gap-8 xl:grid-cols-2">
                        {renderAlerts()}
                        {renderRejected()}
                    </div>,
                );
                return;
            }
        }

        if (widgetId === 'rejected' && visibleWidgets[index - 1] === 'alerts') {
            return;
        }

        const renderer = widgetRenderers[widgetId];
        if (renderer) {
            renderedSections.push(renderer());
        }
    });

    if (loading) {
        return (
            <div className="w-full animate-in fade-in duration-700 font-manrope">
                <div className="mb-10 rounded-[36px] border border-white/70 bg-white/75 px-8 py-9 shadow-[0_20px_50px_rgba(15,23,42,0.06)] backdrop-blur-sm">
                    <div className="mb-5 h-1.5 w-20 rounded-full bg-gradient-to-r from-teal-500 to-emerald-300" />
                    <h2 className="text-[44px] font-black leading-none tracking-tighter text-slate-950 uppercase">{t('admin.dashboard.title')}</h2>
                    <p className="mt-3 text-[11px] font-black uppercase tracking-[0.3em] text-slate-400 opacity-80">Admin overview</p>
                </div>
                <div className="rounded-[36px] border border-slate-100 bg-white/80 p-16 text-center text-sm font-black uppercase tracking-[0.2em] text-slate-400 shadow-[0_18px_40px_rgba(15,23,42,0.05)]">
                    Loading dashboard...
                </div>
            </div>
        );
    }

    return (
        <div className="w-full animate-in fade-in duration-1000 font-manrope">
            <div className="mb-12 grid gap-6 xl:grid-cols-[minmax(0,1.3fr)_340px]">
                <div className="rounded-[36px] border border-white/70 bg-white/80 px-8 py-9 shadow-[0_20px_50px_rgba(15,23,42,0.06)] backdrop-blur-sm">
                    <div className="mb-5 h-1.5 w-20 rounded-full bg-gradient-to-r from-teal-500 to-emerald-300" />
                    <h2 className="text-[44px] font-black leading-none tracking-tighter text-slate-950 uppercase">{t('admin.dashboard.title')}</h2>
                    <p className="mt-3 text-[11px] font-black uppercase tracking-[0.3em] text-slate-400 opacity-80">{t('admin.dashboard.subtitle')}</p>
                </div>
                <div className="rounded-[36px] border border-slate-200/80 bg-[linear-gradient(135deg,rgba(15,23,42,0.98),rgba(30,41,59,0.96))] px-8 py-8 text-white shadow-[0_24px_60px_rgba(15,23,42,0.22)]">
                    <p className="text-[10px] font-black uppercase tracking-[0.32em] text-teal-300">Admin Panel</p>
                    <h3 className="mt-4 text-2xl font-black uppercase tracking-tight">{t('admin.dashboard.quickOverview')}</h3>
                    <p className="mt-4 text-sm font-medium leading-7 text-slate-300">
                        {t('admin.dashboard.quickOverviewBody')}
                    </p>
                </div>
            </div>

            {renderedSections}
        </div>
    );
};

export default AdminDashboard;
