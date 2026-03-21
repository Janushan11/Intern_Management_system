import React, { useState } from 'react';
import { useDashboardData } from '../hooks/useDashboardData';
import { generateDashboardPDF } from '../utils/pdfGenerator';
import { CHART_DATA, SECTOR_DATA } from '../utils/dummyData';

const AdminDashboard = () => {
    const { stats, pendingApprovals, issues, actions } = useDashboardData();
    const [chartMode, setChartMode] = useState('monthly');

    const currentChartData = CHART_DATA[chartMode];

    return (
        <div className="w-full animate-in fade-in duration-1000 font-manrope">
            {/* Header Section */}
            <div className="mb-12">
                <h2 className="text-[42px] font-black text-slate-950 leading-none tracking-tighter uppercase">Dashboard</h2>
                <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em] mt-3 opacity-80">Centralized System Analytics and Operational Intelligence</p>
            </div>

            {/* Row 1: Premium Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 mb-12">
                {stats.map((m, i) => (
                    <div key={i} className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-[0_10px_30px_-15px_rgba(0,0,0,0.05)] flex flex-col justify-between group hover:border-teal-500/30 transition-all cursor-default relative overflow-hidden">
                        <div className="flex justify-between items-start mb-6">
                            <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center shadow-lg shadow-slate-200">
                                <span className="material-symbols-outlined text-white text-[20px]">{m.icon}</span>
                            </div>
                            <div className={`px-2 py-1 rounded-lg ${String(m.trend).includes('-') ? 'bg-red-50 text-red-600' : 'bg-teal-50 text-teal-600'} text-[9px] font-black uppercase tracking-tight`}>
                                {m.trend}
                            </div>
                        </div>
                        <div>
                            <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mb-1 opacity-60">{m.label}</p>
                            <h3 className="text-2xl font-black text-slate-950 leading-none tracking-tighter uppercase">{m.value}</h3>
                        </div>
                        <div className="absolute -right-4 -bottom-4 opacity-[0.03] scale-150 rotate-12 transition-transform group-hover:scale-[1.7] duration-700">
                            <span className="material-symbols-outlined text-[80px]">{m.icon}</span>
                        </div>
                    </div>
                ))}
            </div>

            {/* Row 2: Balanced Analytics Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
                {/* Performance Card */}
                <div className="lg:col-span-2 bg-white p-10 rounded-[48px] border border-slate-100 shadow-sm relative group">
                    <div className="flex justify-between items-center mb-10">
                        <div>
                            <h4 className="text-xl font-black text-slate-950 uppercase tracking-tighter leading-none mb-2">Performance Vector</h4>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] opacity-80">System throughput for {chartMode}</p>
                        </div>
                        <div className="flex items-center gap-6">
                            <button
                                onClick={() => generateDashboardPDF(stats, pendingApprovals, issues)}
                                className="flex items-center gap-2 text-slate-400 hover:text-slate-900 transition-all"
                            >
                                <span className="material-symbols-outlined text-[20px]">print</span>
                                <span className="text-[9px] font-black uppercase tracking-widest">Generate SV Report</span>
                            </button>
                            <div className="flex bg-slate-50 p-1.5 rounded-2xl border border-slate-100 shadow-inner">
                                <button
                                    onClick={() => setChartMode('monthly')}
                                    className={`px-5 py-2 text-[9px] font-black uppercase tracking-widest rounded-xl transition-all ${chartMode === 'monthly' ? 'text-white bg-slate-900 shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}
                                >
                                    Monthly
                                </button>
                                <button
                                    onClick={() => setChartMode('yearly')}
                                    className={`px-5 py-2 text-[9px] font-black uppercase tracking-widest rounded-xl transition-all ${chartMode === 'yearly' ? 'text-white bg-slate-900 shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}
                                >
                                    Yearly
                                </button>
                            </div>
                        </div>
                    </div>
                    <div className="h-64 flex items-end justify-between gap-4 px-4 relative z-10">
                        {currentChartData.map((d, i) => {
                            const maxVal = Math.max(...currentChartData.map(x => x.value));
                            const heightPercentage = (d.value / maxVal) * 100;
                            return (
                                <div key={i} className="flex-1 flex flex-col items-center gap-4 group/bar h-full justify-end">
                                    <div
                                        className={`w-full ${heightPercentage > 80 ? 'bg-teal-500 shadow-[0_0_20px_rgba(45,212,191,0.2)]' : 'bg-slate-900/10'} rounded-2xl transition-all duration-700 group-hover:scale-y-105 origin-bottom relative`}
                                        style={{ height: `${heightPercentage}%` }}
                                    >
                                        <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-950 text-white text-[9px] font-black px-3 py-1.5 rounded-xl opacity-0 group-hover/bar:opacity-100 transition-all translate-y-2 group-hover/bar:translate-y-0 shadow-xl">
                                            {d.value}
                                        </div>
                                    </div>
                                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-tighter opacity-70 group-hover/bar:opacity-100 transition-opacity">{d.label}</span>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Sector Distribution */}
                <div className="bg-white p-10 rounded-[48px] border border-slate-100 shadow-sm flex flex-col justify-between">
                    <div>
                        <h4 className="text-xl font-black text-slate-950 uppercase tracking-tighter leading-none mb-2">Sectors</h4>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] opacity-80">Volumetric Distribution</p>
                    </div>

                    <div className="relative w-44 h-44 mx-auto my-8">
                        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                            <circle cx="18" cy="18" r="16" fill="none" stroke="#F8FAFC" strokeWidth="4.5"></circle>
                            <circle cx="18" cy="18" r="16" fill="none" stroke="#0F172A" strokeWidth="4.5" strokeDasharray="72, 100" strokeLinecap="round"></circle>
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-3xl font-black text-slate-950 tracking-tighter italic">48.2%</span>
                            <span className="text-[8px] font-black text-slate-400 uppercase tracking-[0.3em] mt-1">Aggregate</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        {SECTOR_DATA.map((item, i) => (
                            <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-[20px] border border-white hover:bg-white hover:shadow-lg hover:shadow-slate-100 transition-all cursor-default">
                                <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{item.label}</span>
                                <span className="text-[12px] font-black text-slate-950 italic">{item.val}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Row 3: Pending Approvals */}
            <div className="bg-white rounded-[48px] border border-slate-100 shadow-sm mb-12 overflow-hidden ring-1 ring-slate-100">
                <div className="px-10 py-8 flex justify-between items-center bg-slate-50/20 border-b border-slate-50">
                    <h4 className="text-lg font-black text-slate-950 uppercase tracking-tighter leading-none">Pending Synchronizations ({pendingApprovals.length})</h4>
                    <button className="px-6 py-2.5 bg-slate-950 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-black transition-all shadow-lg shadow-slate-200">View Registry</button>
                </div>
                <div className="overflow-x-auto">
                    {pendingApprovals.length > 0 ? (
                        <table className="w-full text-left">
                            <thead className="bg-[#F8FAFC]/50 text-slate-400 text-[10px] font-black tracking-[0.2em] border-b border-slate-50 uppercase">
                                <tr>
                                    <th className="px-10 py-5">System Entity / Module</th>
                                    <th className="px-10 py-5">Timestamp</th>
                                    <th className="px-10 py-5 text-right">Operational Logic</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {pendingApprovals.map((post, i) => (
                                    <tr key={post.id} className="group hover:bg-slate-50/50 transition-all border-b border-slate-50/50 animate-in slide-in-from-left duration-500" style={{ animationDelay: `${i * 100}ms` }}>
                                        <td className="px-10 py-6">
                                            <div className="flex items-center gap-5">
                                                <div className="w-12 h-12 rounded-2xl bg-white shadow-md border border-slate-100 flex items-center justify-center overflow-hidden p-2 group-hover:scale-110 transition-transform">
                                                    <img src={post.logo} alt={post.company} className="w-full h-full object-contain grayscale opacity-60 group-hover:grayscale-0 group-hover:opacity-100 transition-all" />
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
                                                    Commence
                                                </button>
                                                <button
                                                    onClick={() => actions.rejectPost(post.id)}
                                                    className="px-5 py-2.5 bg-slate-100 text-slate-400 rounded-xl flex items-center gap-2 hover:bg-red-50 hover:text-red-500 transition-all text-[9px] font-black uppercase tracking-widest border border-slate-200"
                                                >
                                                    <span className="material-symbols-outlined text-[16px]">close</span>
                                                    Abort
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <div className="p-24 text-center flex flex-col items-center gap-6 animate-in fade-in zoom-in duration-700">
                            <div className="w-20 h-20 bg-teal-50 rounded-[32px] flex items-center justify-center shadow-inner">
                                <span className="material-symbols-outlined text-[40px] text-teal-400">task_alt</span>
                            </div>
                            <p className="text-xs font-black text-slate-400 uppercase tracking-[0.3em] opacity-80">Synchronized State: No Actions Required</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Row 4: Activity & Issues */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                <div className="bg-white p-10 rounded-[48px] border border-slate-100 shadow-sm min-h-[400px]">
                    <div className="flex justify-between items-center mb-10">
                        <div>
                            <h4 className="text-xl font-black text-slate-950 uppercase tracking-tighter leading-none mb-1">System Alerts</h4>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest opacity-60">High Priority Interrupts</p>
                        </div>
                        <span className="bg-red-500 text-white text-[9px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest shadow-lg shadow-red-200">{issues.length} Critical</span>
                    </div>
                    <div className="space-y-4">
                        {issues.length > 0 ? issues.map((iss, i) => (
                            <div key={iss.id} className="p-6 bg-slate-50/30 rounded-[32px] border border-slate-50 flex gap-6 hover:bg-white hover:border-teal-500/20 hover:shadow-[0_20px_40px_rgba(0,0,0,0.05)] transition-all cursor-pointer group/item relative overflow-hidden">
                                {iss.status === 'in-progress' && <div className="absolute left-0 top-0 w-2 h-full bg-orange-400"></div>}
                                <div className={`w-14 h-14 rounded-2xl ${iss.status === 'resolved' ? 'bg-teal-50 text-teal-500' : 'bg-red-50 text-red-500'} flex items-center justify-center shadow-inner border border-white/50`}>
                                    <span className="material-symbols-outlined text-[24px] filled-icon">{iss.status === 'resolved' ? 'verified' : 'security_update_warning'}</span>
                                </div>
                                <div className="flex-1">
                                    <div className="flex justify-between items-start mb-1">
                                        <h5 className="text-[13px] font-black text-slate-950 uppercase tracking-tight italic">{iss.type}</h5>
                                        <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">{iss.time}</span>
                                    </div>
                                    <p className="text-[11px] font-bold text-slate-400 line-clamp-1 mb-4">{iss.detail}</p>
                                    <div className="flex gap-4">
                                        {iss.status !== 'resolved' && (
                                            <button
                                                onClick={(e) => { e.stopPropagation(); actions.updateIssueStatus(iss.id, 'in-progress'); }}
                                                className="text-[10px] font-black text-orange-500 uppercase tracking-widest hover:underline decoration-2"
                                            >
                                                Initialize Response
                                            </button>
                                        )}
                                        <button
                                            onClick={(e) => { e.stopPropagation(); actions.updateIssueStatus(iss.id, 'resolved'); }}
                                            className="text-[10px] font-black text-teal-600 uppercase tracking-widest hover:underline decoration-2"
                                        >
                                            {iss.status === 'resolved' ? 'Archive log' : 'Secure system'}
                                        </button>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); actions.deleteIssue(iss.id); }}
                                            className="text-[10px] font-black text-slate-300 hover:text-red-500 uppercase tracking-widest ml-auto"
                                        >
                                            Purge
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )) : (
                            <div className="h-full flex flex-col items-center justify-center py-16 opacity-30 italic">
                                <span className="material-symbols-outlined text-[50px] mb-4">gpp_good</span>
                                <p className="text-[10px] font-black uppercase tracking-[0.5em]">System Integrity Nominal</p>
                            </div>
                        )}
                    </div>
                </div>

                <div className="bg-slate-900 p-10 rounded-[48px] border border-slate-800 shadow-2xl relative overflow-hidden group">
                    <div className="relative z-10 flex flex-col h-full">
                        <h4 className="text-xl font-black text-white uppercase tracking-tighter leading-none mb-2">Operation Stream</h4>
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-12">Real-time Global Sync</p>

                        <div className="relative pl-8 space-y-10 before:absolute before:inset-y-0 before:left-[11px] before:w-[2px] before:bg-white/5 overflow-hidden flex-1">
                            {[
                                { title: 'Security Protocol Alpha', desc: 'Secure blockchain backup segment 42 completed.', time: '09:00 AM', color: 'bg-teal-400' },
                                { title: 'Credential Validation', desc: 'Batch approval of 12 supervisor nodes verified.', time: 'Yesterday', color: 'bg-blue-400' },
                                { title: 'Data Ingestion', desc: 'High-fidelity telemetry report deployed to S3 root.', time: '2 Days Ago', color: 'bg-purple-400' }
                            ].map((act, i) => (
                                <div key={i} className="relative group/stream animate-in slide-in-from-bottom duration-500" style={{ animationDelay: `${i * 150}ms` }}>
                                    <div className={`absolute -left-[27px] top-1.5 w-5 h-5 rounded-full border-[4px] border-slate-900 ${act.color} shadow-[0_0_15px_rgba(45,212,191,0.3)] group-hover/stream:scale-125 transition-transform`}></div>
                                    <div>
                                        <p className="text-[13px] font-black text-white uppercase tracking-tight group-hover/stream:text-teal-400 transition-colors">{act.title}</p>
                                        <p className="text-[11px] font-bold text-slate-500 leading-tight mt-1 opacity-80">{act.desc}</p>
                                        <span className="text-[9px] font-black text-slate-600 uppercase mt-3 tracking-widest inline-block border-[0.5px] border-slate-800 px-2 py-0.5 rounded-lg">{act.time}</span>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <button className="mt-12 w-full py-5 bg-white/5 border border-white/10 rounded-3xl text-[10px] font-black text-white uppercase tracking-[0.3em] hover:bg-white hover:text-slate-900 transition-all">
                            Access Global Logs
                        </button>
                    </div>
                    <div className="absolute -right-20 -bottom-20 opacity-5 scale-150 rotate-45 pointer-events-none">
                        <span className="material-symbols-outlined text-[300px] text-white">dns</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
