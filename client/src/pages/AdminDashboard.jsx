import React from 'react';
import { useDashboardData } from '../hooks/useDashboardData';
import { generateDashboardPDF } from '../utils/pdfGenerator';

const AdminDashboard = () => {
    const { loading, stats, pendingApprovals, notifications, issues, actions } = useDashboardData();

    if (loading) {
        return (
            <div className="w-full animate-in fade-in duration-700 font-manrope">
                <div className="mb-12">
                    <h2 className="text-[42px] font-black text-slate-950 leading-none tracking-tighter uppercase">Dashboard</h2>
                    <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em] mt-3 opacity-80">Centralized System Analytics and Operational Intelligence</p>
                </div>
                <div className="rounded-[40px] border border-slate-100 bg-white p-16 text-center text-sm font-black uppercase tracking-[0.2em] text-slate-400">
                    Loading live admin dashboard...
                </div>
            </div>
        );
    }

    return (
        <div className="w-full animate-in fade-in duration-1000 font-manrope">
            <div className="mb-12">
                <h2 className="text-[42px] font-black text-slate-950 leading-none tracking-tighter uppercase">Dashboard</h2>
                <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em] mt-3 opacity-80">Live administrative moderation and user overview</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                {stats.map((item) => (
                    <div key={item.id} className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-[0_10px_30px_-15px_rgba(0,0,0,0.05)] relative overflow-hidden">
                        <div className="flex justify-between items-start mb-6">
                            <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center shadow-lg shadow-slate-200">
                                <span className="material-symbols-outlined text-white text-[20px]">{item.icon}</span>
                            </div>
                            <div className="px-2 py-1 rounded-lg bg-teal-50 text-teal-600 text-[9px] font-black uppercase tracking-tight">
                                {item.trend}
                            </div>
                        </div>
                        <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-1 opacity-60">{item.label}</p>
                        <h3 className="text-2xl font-black text-slate-950 leading-none tracking-tighter uppercase">{item.value}</h3>
                    </div>
                ))}
            </div>

            <div className="bg-white rounded-[48px] border border-slate-100 shadow-sm mb-12 overflow-hidden ring-1 ring-slate-100">
                <div className="px-10 py-8 flex justify-between items-center bg-slate-50/20 border-b border-slate-50">
                    <h4 className="text-lg font-black text-slate-950 uppercase tracking-tighter leading-none">Pending Blog Approvals ({pendingApprovals.length})</h4>
                    <button
                        onClick={() => generateDashboardPDF(stats, pendingApprovals, issues)}
                        className="px-6 py-2.5 bg-slate-950 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-black transition-all shadow-lg shadow-slate-200"
                    >
                        Export Summary
                    </button>
                </div>
                <div className="overflow-x-auto">
                    {pendingApprovals.length > 0 ? (
                        <table className="w-full text-left">
                            <thead className="bg-[#F8FAFC]/50 text-slate-400 text-[10px] font-black tracking-[0.2em] border-b border-slate-50 uppercase">
                                <tr>
                                    <th className="px-10 py-5">Article</th>
                                    <th className="px-10 py-5">Submitted</th>
                                    <th className="px-10 py-5 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {pendingApprovals.map((post) => (
                                    <tr key={post.id} className="group hover:bg-slate-50/50 transition-all">
                                        <td className="px-10 py-6">
                                            <div className="flex items-center gap-5">
                                                <div className="w-12 h-12 rounded-2xl bg-white shadow-md border border-slate-100 flex items-center justify-center overflow-hidden p-2">
                                                    <img src={post.logo} alt={post.company} className="w-full h-full object-contain" />
                                                </div>
                                                <div>
                                                    <p className="text-[13px] font-black text-slate-950 leading-tight uppercase tracking-tight">{post.title}</p>
                                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-1 opacity-70">{post.company}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-10 py-6 text-[11px] font-black text-slate-500 uppercase tracking-tighter italic opacity-80">{post.date}</td>
                                        <td className="px-10 py-6 text-right">
                                            <div className="flex justify-end gap-3">
                                                <button
                                                    onClick={() => actions.approvePost(post.id)}
                                                    className="px-5 py-2.5 bg-teal-500 text-white rounded-xl flex items-center gap-2 hover:bg-teal-600 transition-all shadow-lg shadow-teal-500/10 text-[9px] font-black uppercase tracking-widest"
                                                >
                                                    <span className="material-symbols-outlined text-[16px]">check</span>
                                                    Approve
                                                </button>
                                                <button
                                                    onClick={() => actions.rejectPost(post.id)}
                                                    className="px-5 py-2.5 bg-slate-100 text-slate-500 rounded-xl flex items-center gap-2 hover:bg-red-50 hover:text-red-500 transition-all text-[9px] font-black uppercase tracking-widest border border-slate-200"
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
                        <div className="p-24 text-center flex flex-col items-center gap-6">
                            <div className="w-20 h-20 bg-teal-50 rounded-[32px] flex items-center justify-center shadow-inner">
                                <span className="material-symbols-outlined text-[40px] text-teal-400">task_alt</span>
                            </div>
                            <p className="text-xs font-black text-slate-400 uppercase tracking-[0.3em] opacity-80">No pending blog approvals right now</p>
                        </div>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                <div className="bg-white p-10 rounded-[48px] border border-slate-100 shadow-sm min-h-[320px]">
                    <div className="flex justify-between items-center mb-10">
                        <div>
                            <h4 className="text-xl font-black text-slate-950 uppercase tracking-tighter leading-none mb-1">Live Alerts</h4>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest opacity-60">Real moderation notifications only</p>
                        </div>
                        <span className="bg-orange-500 text-white text-[9px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest shadow-lg shadow-orange-200">{notifications.length} Pending</span>
                    </div>
                    <div className="space-y-4">
                        {notifications.length > 0 ? notifications.map((notification) => (
                            <div key={notification.id} className="p-6 bg-slate-50/30 rounded-[32px] border border-slate-50 flex gap-6 relative overflow-hidden">
                                <div className="absolute left-0 top-0 w-2 h-full bg-orange-400"></div>
                                <div className="w-14 h-14 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center shadow-inner border border-white/50">
                                    <span className="material-symbols-outlined text-[24px] filled-icon">notification_important</span>
                                </div>
                                <div className="flex-1">
                                    <div className="flex justify-between items-start mb-1">
                                        <h5 className="text-[13px] font-black text-slate-950 uppercase tracking-tight italic">{notification.title}</h5>
                                        <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">{notification.time}</span>
                                    </div>
                                    <p className="text-[11px] font-bold text-slate-400">{notification.desc}</p>
                                </div>
                            </div>
                        )) : (
                            <div className="h-full flex flex-col items-center justify-center py-16 opacity-30 italic">
                                <span className="material-symbols-outlined text-[50px] mb-4">notifications_off</span>
                                <p className="text-[10px] font-black uppercase tracking-[0.5em]">No live alerts</p>
                            </div>
                        )}
                    </div>
                </div>

                <div className="bg-slate-900 p-10 rounded-[48px] border border-slate-800 shadow-2xl relative overflow-hidden">
                    <div className="relative z-10 flex flex-col h-full">
                        <h4 className="text-xl font-black text-white uppercase tracking-tighter leading-none mb-2">Rejected Content</h4>
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-12">Real moderation outcomes only</p>
                        <div className="space-y-4 flex-1">
                            {issues.length > 0 ? issues.map((issue) => (
                                <div key={issue.id} className="rounded-[28px] border border-white/10 bg-white/5 p-5">
                                    <p className="text-[11px] font-black uppercase tracking-[0.16em] text-rose-300">{issue.type}</p>
                                    <p className="mt-3 text-sm font-bold text-white">{issue.detail}</p>
                                    <p className="mt-3 text-[10px] font-black uppercase tracking-[0.16em] text-slate-500">{issue.time}</p>
                                </div>
                            )) : (
                                <div className="flex h-full items-center justify-center rounded-[28px] border border-white/10 bg-white/5 p-8 text-center text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">
                                    No rejected moderation items right now
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
