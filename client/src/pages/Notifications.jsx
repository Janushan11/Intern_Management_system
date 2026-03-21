import React, { useState } from 'react';
import { useDashboardData } from '../hooks/useDashboardData';

const Notifications = () => {
    const { notifications, actions, stats } = useDashboardData();
    const [filter, setFilter] = useState('All'); // 'All', 'Unread', 'High'

    const filteredNotifications = notifications.filter(n => {
        if (filter === 'Unread') return n.unread;
        if (filter === 'High') return n.priority === 'High' || n.priority === 'Critical';
        return true;
    });

    const unreadCount = notifications.filter(n => n.unread).length;

    return (
        <div className="w-full animate-in fade-in duration-700">
            {/* Premium Stats Overview (Dynamic) */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
                {[
                    { label: 'TOTAL ALERTS', value: notifications.length, icon: 'notifications_active', color: 'text-blue-500', bg: 'bg-blue-50', trend: 'Sync: Active' },
                    { label: 'UNREAD', value: unreadCount, icon: 'mark_email_unread', color: 'text-red-500', bg: 'bg-red-50', trend: `${unreadCount} Actionable` },
                    { label: 'ACTION REQUIRED', value: notifications.filter(n => n.priority === 'High' || n.priority === 'Critical').length, icon: 'pending_actions', color: 'text-orange-500', bg: 'bg-orange-50', trend: 'High Priority' },
                    { label: 'SYSTEM HEALTH', value: '99.9%', icon: 'cloud_done', color: 'text-teal-500', bg: 'bg-teal-50', trend: 'Optimal' }
                ].map((m, i) => (
                    <div key={i} className="bg-white p-4 rounded-[20px] border border-slate-100 shadow-sm flex flex-col justify-between group hover:border-teal-200 transition-all cursor-default">
                        <div className="flex justify-between items-start mb-3">
                            <div className={`w-8 h-8 ${m.bg} ${m.color} rounded-lg flex items-center justify-center`}>
                                <span className="material-symbols-outlined text-[18px] filled-icon">{m.icon}</span>
                            </div>
                            <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-teal-50 text-teal-600 uppercase">
                                {m.trend}
                            </span>
                        </div>
                        <div>
                            <p className="text-slate-400 text-[9px] font-black uppercase tracking-[0.15em] mb-1 leading-none">{m.label}</p>
                            <h3 className="text-xl font-black text-slate-900 leading-none group-hover:text-teal-600 transition-colors tracking-tight">{m.value}</h3>
                        </div>
                    </div>
                ))}
            </div>

            {/* Main Notifications Stream: Functional SaaS Layout */}
            <div className="bg-white rounded-[24px] border border-slate-100 shadow-sm overflow-hidden mb-10 min-h-[500px]">
                <div className="p-6 border-b border-slate-50 flex flex-wrap justify-between items-center bg-slate-50/20 gap-4">
                    <div>
                        <h3 className="text-lg font-black text-slate-900 leading-none mb-1.5 uppercase tracking-tighter">Active Priority Alerts ({filteredNotifications.length})</h3>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Real-time system monitoring and event logs</p>
                    </div>
                    <div className="flex gap-2">
                        <select
                            onChange={(e) => setFilter(e.target.value)}
                            className="bg-white border border-slate-100 rounded-xl px-4 py-2 text-[10px] font-black text-slate-500 uppercase tracking-widest outline-none shadow-sm focus:border-teal-500"
                        >
                            <option value="All">All Events</option>
                            <option value="Unread">Pending Read</option>
                            <option value="High">Priority Only</option>
                        </select>
                        <button
                            onClick={() => actions.markAllAsRead()}
                            className="px-4 py-2 bg-white border border-slate-100 rounded-xl text-[10px] font-black text-slate-500 hover:text-teal-600 transition-all shadow-sm uppercase tracking-widest"
                        >
                            Mark All Read
                        </button>
                        <button className="px-4 py-2 bg-slate-900 text-white rounded-xl text-[10px] font-black hover:bg-black transition-all shadow-lg shadow-slate-200 uppercase tracking-widest leading-none">Export Logs</button>
                    </div>
                </div>

                <div className="divide-y divide-slate-50/50">
                    {filteredNotifications.length > 0 ? filteredNotifications.map((nt, idx) => (
                        <div key={nt.id} className={`p-6 group transition-all relative flex items-start gap-5 ${nt.unread ? 'bg-teal-50/5' : 'hover:bg-[#F1F7F6]/10'}`}>
                            {nt.unread && <div className="absolute left-0 top-0 w-1 h-full bg-teal-500"></div>}
                            <div className={`w-10 h-10 rounded-[14px] flex items-center justify-center flex-shrink-0 transition-all border ${nt.priority === 'Critical' ? 'bg-red-50 text-red-500 border-red-100 shadow-sm' :
                                nt.priority === 'High' ? 'bg-orange-50 text-orange-500 border-orange-100 shadow-sm' :
                                    'bg-blue-50 text-blue-500 border-blue-100 shadow-sm'
                                }`}>
                                <span className="material-symbols-outlined text-[20px] filled-icon">{nt.icon}</span>
                            </div>

                            <div className="flex-1 min-w-0">
                                <div className="flex justify-between items-center mb-1">
                                    <h4 className={`text-[13px] font-black uppercase tracking-tight group-hover:text-teal-600 transition-colors leading-tight truncate pr-4 ${nt.unread ? 'text-slate-900' : 'text-slate-500'}`}>
                                        {nt.title}
                                    </h4>
                                    <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest flex-shrink-0">{nt.time}</span>
                                </div>
                                <p className="text-[11px] font-bold text-slate-500 mb-3 leading-relaxed line-clamp-2 max-w-2xl">{nt.desc}</p>
                                <div className="flex items-center gap-4">
                                    <span className={`px-2 py-0.5 border text-[8px] font-black uppercase tracking-widest rounded ${nt.unread ? 'bg-teal-50 border-teal-100 text-teal-600' : 'bg-slate-50 border-slate-100 text-slate-400'}`}>
                                        {nt.category}
                                    </span>
                                    {nt.unread && (
                                        <button
                                            onClick={() => actions.markAsRead(nt.id)}
                                            className="text-[9px] font-black text-teal-600 hover:text-teal-700 uppercase tracking-[0.1em] transition-all"
                                        >
                                            MARK AS READ
                                        </button>
                                    )}
                                    <button className="text-[9px] font-black text-slate-400 hover:text-teal-600 uppercase tracking-[0.1em] flex items-center gap-1 transition-all group/btn">
                                        EXECUTE ACTION <span className="material-symbols-outlined text-[12px] group-hover:translate-x-1 transition-transform">arrow_forward</span>
                                    </button>
                                </div>
                            </div>

                            <div className="opacity-0 group-hover:opacity-100 transition-all flex flex-col gap-1 translate-x-4 group-hover:translate-x-0">
                                <button
                                    onClick={() => actions.deleteNotification(nt.id)}
                                    className="w-8 h-8 bg-white border border-slate-100 text-slate-200 hover:text-red-500 rounded-lg flex items-center justify-center shadow-sm hover:border-red-100 transition-all"
                                    title="Dismiss"
                                >
                                    <span className="material-symbols-outlined text-[18px]">delete_sweep</span>
                                </button>
                                {!nt.unread && (
                                    <button className="w-8 h-8 bg-white border border-slate-100 text-slate-200 hover:text-teal-500 rounded-lg flex items-center justify-center shadow-sm hover:border-teal-100 transition-all">
                                        <span className="material-symbols-outlined text-[18px]">archive</span>
                                    </button>
                                )}
                            </div>
                        </div>
                    )) : (
                        <div className="h-64 flex flex-col items-center justify-center text-center p-10 animate-in fade-in duration-500">
                            <span className="material-symbols-outlined text-[60px] text-slate-100 mb-4">notifications_off</span>
                            <h4 className="text-sm font-black text-slate-400 uppercase tracking-widest">Workspace is quiet</h4>
                            <p className="text-[10px] font-bold text-slate-300 uppercase tracking-tighter mt-1">Check back later for system updates</p>
                        </div>
                    )}
                </div>

                {/* More Records Footer */}
                <div className="p-5 bg-slate-50/10 text-center border-t border-slate-50/50">
                    <button className="text-[9px] font-black text-slate-400 hover:text-teal-600 uppercase tracking-[0.2em] flex items-center gap-2 mx-auto transition-all group">
                        FETCH PREVIOUS RECORDS <span className="material-symbols-outlined text-[14px] group-hover:translate-y-0.5 transition-transform">expand_more</span>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Notifications;
