import React, { useState } from 'react';
import { useEngagement } from '../components/common/GlobalEngagement';
import { motion, AnimatePresence } from 'framer-motion';

const Reports = () => {
    const { showToast } = useEngagement();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [reportType, setReportType] = useState('PDF');
    const [dateRange, setDateRange] = useState('Last 30 Days');
    const [chartMode, setChartMode] = useState('Realtime');
    const [formErrors, setFormErrors] = useState({});
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        parameters: ['User Growth', 'Success Rate']
    });

    const stats = [
        { label: 'TOTAL ANALYTICS', value: '1,482', trend: '+12.5%', icon: 'summarize', color: 'text-blue-500', bg: 'bg-blue-50' },
        { label: 'NODE THROUGHPUT', value: '4.8k', trend: 'Monthly Peak', icon: 'trending_up', color: 'text-teal-500', bg: 'bg-teal-50' },
        { label: 'LATENCY AVG', value: '18h', trend: '-2h improvement', icon: 'timer', color: 'text-indigo-500', bg: 'bg-indigo-50' },
        { label: 'SYSTEM INGRESS', value: '+420', trend: 'Net this month', icon: 'person_add', color: 'text-emerald-500', bg: 'bg-emerald-50' },
    ];

    const reportLinks = [
        { title: 'User Engagement Report', desc: 'Detailed breakdown of active interns vs companies.', date: 'Oct 24, 2023', type: 'PDF' },
        { title: 'Internship Success Rate', desc: 'Placement statistics across all registered domains.', date: 'Oct 22, 2023', type: 'Excel' },
        { title: 'System Performance Log', desc: 'Server uptime and API response duration metrics.', date: 'Oct 20, 2023', type: 'JSON' }
    ];

    const validateForm = () => {
        const errors = {};
        if (!formData.title.trim()) errors.title = 'Report title is required';
        if (!formData.description.trim()) errors.description = 'Reporting scope is required';
        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleGenerateReport = (e) => {
        e.preventDefault();
        if (!validateForm()) {
            showToast('Reporting parameters incomplete', 'error', 'Validation failed');
            return;
        }
        showToast(`Custom report "${formData.title}" is being synthesized`, 'info', 'Generating report');
        setTimeout(() => {
            showToast(`Report "${formData.title}" ready for download`, 'success', 'Report generated');
            setIsModalOpen(false);
        }, 2000);
    };

    return (
        <div className="w-full animate-in fade-in duration-700">
            {/* LARGE COMMAND HEADER */}
            <div className="mb-10">
                <h1 className="text-6xl font-black text-slate-900 tracking-tighter mb-2 uppercase leading-[0.8] animate-in slide-in-from-left duration-700">SYSTEM ANALYTICS</h1>
                <p className="text-slate-400 font-black text-[10px] uppercase tracking-[0.3em] ml-1">Data Synthesis and Operational Intelligence</p>
            </div>

            {/* Premium Metrics Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
                {stats.map((s, i) => (
                    <div key={i} className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm flex flex-col justify-between group hover:border-[#0D9488]/30 transition-all cursor-default relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-teal-500/5 blur-3xl -mr-12 -mt-12 rounded-full group-hover:bg-teal-500/10 transition-all"></div>
                        <div className="flex justify-between items-start mb-4 relative z-10">
                            <div className={`w-10 h-10 ${s.bg} ${s.color} rounded-[14px] flex items-center justify-center shadow-sm`}>
                                <span className="material-symbols-outlined text-[20px] filled-icon">{s.icon}</span>
                            </div>
                            <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-teal-50 text-teal-600 border border-teal-100">
                                {s.trend.includes('%') ? s.trend : 'PEAK'}
                            </span>
                        </div>
                        <div className="relative z-10 transition-transform group-hover:translate-x-1 duration-300">
                            <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] mb-1.5 leading-none">{s.label}</p>
                            <h3 className="text-3xl font-black text-slate-900 leading-none group-hover:text-[#0D9488] transition-colors tracking-tighter">{s.value}</h3>
                        </div>
                    </div>
                ))}
            </div>

            {/* Main Visualizations Area */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
                {/* Large Performance Chart */}
                <div className="lg:col-span-2 bg-white rounded-[40px] border border-slate-100 shadow-sm p-10 min-h-[480px] relative overflow-hidden group/chart">
                    <div className="flex justify-between items-start mb-12 relative z-10">
                        <div>
                            <h3 className="text-xl font-black text-slate-900 leading-none mb-2 uppercase tracking-tighter">Mission Throughput</h3>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Cross-sector internship lifecycle telemetry</p>
                        </div>
                        <div className="flex bg-slate-50 p-1.5 rounded-2xl border border-slate-100 shadow-inner">
                            <button
                                onClick={() => setChartMode('Monthly')}
                                className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest leading-none transition-all ${chartMode === 'Monthly' ? 'bg-slate-900 text-white shadow-xl' : 'text-slate-400 hover:text-slate-600'}`}
                            >
                                Monthly
                            </button>
                            <button
                                onClick={() => setChartMode('Realtime')}
                                className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest leading-none transition-all ${chartMode === 'Realtime' ? 'bg-slate-900 text-white shadow-xl' : 'text-slate-400 hover:text-slate-600'}`}
                            >
                                Realtime
                            </button>
                        </div>
                    </div>

                    <div className="absolute inset-x-10 bottom-12 top-32 flex items-end gap-4 relative z-0">
                        {(chartMode === 'Monthly'
                            ? [30, 45, 35, 70, 45, 60, 40, 65, 50, 80, 55, 65]
                            : [40, 65, 45, 90, 55, 75, 50, 85, 60, 95, 70, 80]
                        ).map((h, i) => (
                            <div key={i} className="flex-1 transition-all duration-700 hover:scale-x-110 origin-bottom relative group/bar">
                                <div className="w-full bg-slate-50 rounded-t-2xl absolute inset-0 opacity-40"></div>
                                <div className={`w-full bg-gradient-to-t from-teal-500 to-teal-400 rounded-t-2xl shadow-[0_5px_15px_rgba(20,184,166,0.2)] relative transition-all duration-700 group-hover/chart:opacity-60 hover:!opacity-100`} style={{ height: `${h}%` }}>
                                    <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] font-black px-2.5 py-1.5 rounded-xl opacity-0 group-hover/bar:opacity-100 transition-all shadow-2xl scale-75 group-hover/bar:scale-100 border border-slate-800">{h}K</div>
                                </div>
                                <p className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-[9px] font-black text-slate-300 uppercase tracking-tighter leading-none opacity-0 group-hover/chart:opacity-100 transition-opacity">NOV {i + 1}</p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Donut / Category Card */}
                <div className="bg-white rounded-[40px] p-10 border border-slate-100 shadow-sm relative flex flex-col justify-between overflow-hidden group/donut">
                    <div className="absolute -top-20 -right-20 w-64 h-64 bg-teal-500/5 blur-[100px] rounded-full group-hover/donut:bg-teal-500/10 transition-all duration-1000"></div>

                    <div>
                        <h3 className="text-xl font-black text-slate-900 leading-none mb-2 uppercase tracking-tighter">Sector Load</h3>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Operational distribution across registry</p>
                    </div>

                    <div className="flex justify-center items-center py-10 relative">
                        <div className="w-44 h-44 rounded-full border-[12px] border-slate-50 flex items-center justify-center relative shadow-inner">
                            <div className="w-44 h-44 rounded-full border-[12px] border-teal-500 absolute -inset-[12px] border-l-transparent border-b-transparent rotate-45 transition-all duration-1000 group-hover/donut:rotate-[225deg] shadow-[0_0_20px_rgba(20,184,166,0.1)]"></div>
                            <div className="text-center">
                                <p className="text-4xl font-black text-slate-900 tracking-tighter leading-none mb-1">68%</p>
                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] leading-none">CORE TECH</p>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4 relative z-10">
                        {[
                            { label: 'Engineering & AI', val: '68%', color: 'bg-slate-900' },
                            { label: 'Strategic Design', val: '18%', color: 'bg-teal-500' },
                            { label: 'Operations hub', val: '14%', color: 'bg-slate-200' }
                        ].map((cat, i) => (
                            <div key={i} className="flex items-center justify-between group/item p-2 rounded-xl hover:bg-slate-50 transition-all">
                                <div className="flex items-center gap-3">
                                    <div className={`w-2 h-2 rounded-full ${cat.color} group-hover/item:scale-125 transition-all`}></div>
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none group-hover/item:text-slate-900 transition-colors uppercase">{cat.label}</span>
                                </div>
                                <span className="text-sm font-black text-slate-900 leading-none">{cat.val}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Generated Reports Area */}
            <div className="bg-white rounded-[40px] border border-slate-100 shadow-sm overflow-hidden mb-12">
                <div className="p-10 border-b border-slate-50 flex justify-between items-center bg-slate-50/20">
                    <div>
                        <h3 className="text-2xl font-black text-slate-900 leading-none mb-2 uppercase tracking-tighter">Operational Archive</h3>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Synchronized data snapshots and system audits</p>
                    </div>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-black px-8 py-4 rounded-2xl text-[10px] uppercase tracking-[0.2em] transition-all shadow-2xl shadow-slate-200 active:scale-95 group"
                    >
                        <span className="material-symbols-outlined text-[18px] group-hover:rotate-180 transition-transform">autorenew</span>
                        Synthesize Report
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 divide-x divide-slate-50/50">
                    {reportLinks.map((rep, i) => (
                        <div key={i} className="p-10 group hover:bg-[#F1F7F6]/10 transition-all cursor-pointer relative border-b md:border-b-0 border-slate-50/50">
                            <div className="flex justify-between items-start mb-8">
                                <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-slate-300 group-hover:text-teal-500 group-hover:bg-teal-50 transition-all border border-slate-100 shadow-sm group-hover:shadow-lg group-hover:shadow-teal-500/10">
                                    <span className="material-symbols-outlined text-[28px]">inventory_2</span>
                                </div>
                                <span className="px-3 py-1 bg-slate-900 text-white text-[9px] font-black uppercase tracking-widest rounded-xl shadow-lg shadow-slate-200">{rep.type}</span>
                            </div>
                            <h4 className="text-lg font-black text-slate-900 mb-2 group-hover:text-teal-600 transition-colors uppercase tracking-tight leading-tight">{rep.title}</h4>
                            <p className="text-[11px] font-bold text-slate-400 leading-relaxed mb-10 line-clamp-2 uppercase tracking-tighter">{rep.desc}</p>
                            <div className="flex justify-between items-center bg-slate-50/70 p-4 rounded-2xl border border-slate-100 group-hover:bg-teal-50/50 group-hover:border-teal-100 transition-all">
                                <div>
                                    <p className="text-[8px] font-black text-slate-400 uppercase mb-0.5 tracking-widest">TIMESTAMP</p>
                                    <p className="text-[10px] font-black text-slate-900 uppercase">{rep.date}</p>
                                </div>
                                <button className="w-10 h-10 bg-white rounded-xl flex items-center justify-center border border-slate-200 hover:border-teal-500 hover:text-teal-500 transition-all group-hover:scale-110 shadow-sm">
                                    <span className="material-symbols-outlined text-[20px]">cloud_download</span>
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* SYNTHESIZE MODAL */}
            <AnimatePresence>
                {isModalOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[200]"
                            onClick={() => setIsModalOpen(false)}
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-[600px] bg-white rounded-[48px] shadow-2xl z-[201] overflow-hidden flex flex-col border border-slate-100"
                        >
                            <div className="p-10 border-b border-slate-50 flex justify-between items-center bg-[#F8FAFC]">
                                <div>
                                    <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tighter leading-none mb-1">Synthesize Data</h2>
                                    <p className="text-[10px] font-black text-teal-600 uppercase tracking-[0.3em]">Operational Intelligence Extraction</p>
                                </div>
                                <button onClick={() => setIsModalOpen(false)} className="w-12 h-12 flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-white rounded-2xl transition-all shadow-sm">
                                    <span className="material-symbols-outlined">close</span>
                                </button>
                            </div>

                            <div className="p-10 space-y-8 max-h-[70vh] overflow-y-auto custom-scrollbar">
                                <form onSubmit={handleGenerateReport} className="space-y-8">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Report Designation</label>
                                        <input
                                            value={formData.title}
                                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                            className={`w-full bg-slate-50 border-2 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700 outline-none transition-all ${formErrors.title ? 'border-rose-100 ring-4 ring-rose-50' : 'border-transparent focus:border-teal-500/20 focus:ring-4 focus:ring-teal-500/10'}`}
                                            placeholder="e.g. Q4 PERFORMANCE AUDIT"
                                        />
                                        {formErrors.title && <p className="text-[9px] font-black text-rose-500 uppercase tracking-widest mt-2 ml-2">{formErrors.title}</p>}
                                    </div>

                                    <div className="grid grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Data Format</label>
                                            <div className="flex gap-2">
                                                {['PDF', 'XLS', 'JSON'].map(type => (
                                                    <button
                                                        key={type}
                                                        type="button"
                                                        onClick={() => setReportType(type)}
                                                        className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all ${reportType === type ? 'bg-slate-900 border-slate-900 text-white shadow-lg' : 'bg-white border-slate-100 text-slate-400 hover:border-slate-300'}`}
                                                    >
                                                        {type}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Temporal Scope</label>
                                            <select
                                                value={dateRange}
                                                onChange={(e) => setDateRange(e.target.value)}
                                                className="w-full bg-slate-50 border-none rounded-xl px-5 py-3.5 text-[11px] font-black text-slate-500 uppercase tracking-widest outline-none cursor-pointer hover:bg-slate-100 transition-all"
                                            >
                                                <option>Last 24 Hours</option>
                                                <option>Last 7 Days</option>
                                                <option>Last 30 Days</option>
                                                <option>Custom Range</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Extraction Summary</label>
                                        <textarea
                                            value={formData.description}
                                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                            rows="3"
                                            className={`w-full bg-slate-50 border-2 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700 outline-none transition-all resize-none ${formErrors.description ? 'border-rose-100 ring-4 ring-rose-50' : 'border-transparent focus:border-teal-500/20'}`}
                                            placeholder="DESCRIBE THE SCOPE OF SYNTHESIS..."
                                        />
                                        {formErrors.description && <p className="text-[9px] font-black text-rose-500 uppercase tracking-widest mt-2 ml-2">{formErrors.description}</p>}
                                    </div>

                                    <div className="flex items-center gap-3 p-5 bg-teal-50/50 rounded-2xl border border-teal-100/50">
                                        <span className="material-symbols-outlined text-teal-600 text-[20px]">query_stats</span>
                                        <p className="text-[9px] font-black text-teal-700 uppercase tracking-[0.2em]">Extraction nodes will perform a deep audit of the registry database. This may take a few seconds.</p>
                                    </div>
                                </form>
                            </div>

                            <div className="p-10 bg-slate-50 border-t border-slate-100 flex gap-4">
                                <button
                                    onClick={() => setIsModalOpen(false)}
                                    className="flex-1 py-5 bg-white hover:bg-slate-100 text-slate-500 text-xs font-black rounded-3xl border border-slate-100 transition-all uppercase tracking-widest"
                                >
                                    Abort Synthesis
                                </button>
                                <button
                                    onClick={handleGenerateReport}
                                    className="flex-[2] py-5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-black rounded-3xl shadow-xl shadow-slate-200 transition-all active:scale-95 uppercase tracking-widest"
                                >
                                    Authorize Extraction
                                </button>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Reports;
