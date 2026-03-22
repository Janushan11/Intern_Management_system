import React, { useState } from 'react';
import { useEngagement } from '../components/common/GlobalEngagement';
import { motion, AnimatePresence } from 'framer-motion';

const Applications = () => {
    const { showToast } = useEngagement();
    const [activeTab, setActiveTab] = useState('All Applications');
    const [selectedApp, setSelectedApp] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');

    const metrics = [
        { label: 'Total Applications', value: '8,421', trend: '+18% growth', icon: 'description', color: 'text-blue-500', bg: 'bg-blue-50' },
        { label: 'New Applications', value: '156', trend: 'Flash growth', icon: 'new_releases', color: 'text-emerald-500', bg: 'bg-emerald-50' },
        { label: 'Under Review', value: '1,240', trend: 'Action Required', icon: 'fact_check', color: 'text-orange-500', bg: 'bg-orange-50' },
        { label: 'Conversion Rate', value: '64%', trend: 'Sector Peak', icon: 'stars', color: 'text-teal-500', bg: 'bg-teal-50' },
    ];

    const [apps, setApps] = useState([
        {
            id: 'APP-5821',
            name: 'Sarah Jenkins',
            internship: 'Cloud Architect Intern',
            company: 'Google Cloud',
            date: '2 hours ago',
            match: '98%',
            status: 'Under Review',
            avatar: 'https://i.pravatar.cc/150?u=sarah'
        },
        {
            id: 'APP-5822',
            name: 'David Chen',
            internship: 'DevOps Engineer',
            company: 'Amazon AWS',
            date: '5 hours ago',
            match: '85%',
            status: 'Shortlisted',
            avatar: 'https://i.pravatar.cc/150?u=david'
        },
        {
            id: 'APP-5823',
            name: 'Emma Wilson',
            internship: 'UI/UX Designer',
            company: 'Figma',
            date: 'Oct 23, 2023',
            match: '92%',
            status: 'Interviewed',
            avatar: 'https://i.pravatar.cc/150?u=emma'
        }
    ]);

    const tabs = ['All Applications', 'New', 'Shortlisted', 'Interviewed', 'Hired', 'Rejected'];

    const handleStatusUpdate = (appId, newStatus) => {
        setApps(apps.map(app => app.id === appId ? { ...app, status: newStatus } : app));
        showToast(`Application ${appId} transition to ${newStatus} authorized`, 'success');
        if (selectedApp && selectedApp.id === appId) {
            setSelectedApp({ ...selectedApp, status: newStatus });
        }
    };

    const filteredApps = apps.filter(app => {
        const matchesSearch = app.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            app.internship.toLowerCase().includes(searchQuery.toLowerCase()) ||
            app.company.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesTab = activeTab === 'All Applications' || app.status === activeTab || (activeTab === 'New' && app.status === 'Under Review');
        return matchesSearch && matchesTab;
    });

    return (
        <div className="w-full animate-in fade-in duration-700">
            {/* LARGE COMMAND HEADER */}
            <div className="mb-10">
                <h1 className="text-dashboard-title animate-in slide-in-from-left duration-700">Applications</h1>
                <p className="text-base font-medium text-[#475569] mt-2 ml-1">Track applications, review progress, and hiring stages</p>
            </div>

            {/* Premium Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
                {metrics.map((m, i) => (
                    <div key={i} className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm flex flex-col justify-between group hover:border-[#0D9488]/30 transition-all cursor-default relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-teal-500/5 blur-3xl -mr-12 -mt-12 rounded-full group-hover:bg-teal-500/10 transition-all"></div>
                        <div className="flex justify-between items-start mb-4 relative z-10">
                            <div className={`w-10 h-10 ${m.bg} ${m.color} rounded-[14px] flex items-center justify-center shadow-sm`}>
                                <span className="material-symbols-outlined text-[20px] filled-icon">{m.icon}</span>
                            </div>
                            <span className="text-[0.875rem] font-black px-3 py-1 rounded-full bg-teal-50 text-teal-600 border border-teal-100">
                                {m.trend.split(' ')[0]}
                            </span>
                        </div>
                        <div className="relative z-10 transition-transform group-hover:translate-x-1 duration-300">
                            <p className="text-slate-400 text-[0.875rem] font-black uppercase tracking-[0.2em] mb-1.5 leading-none">{m.label}</p>
                            <h3 className="text-3xl font-black text-slate-900 leading-none group-hover:text-[#0D9488] transition-colors tracking-tighter">{m.value}</h3>
                        </div>
                    </div>
                ))}
            </div>

            {/* Pipeline Visualization */}
            <div className="bg-white p-10 rounded-[40px] border border-slate-100 shadow-sm mb-10 relative overflow-hidden group/pipeline">
                <div className="absolute -top-32 -right-32 w-80 h-80 bg-teal-500/5 blur-[100px] rounded-full group-hover/pipeline:bg-teal-500/10 transition-all duration-1000"></div>

                <div className="flex justify-between items-center max-w-5xl mx-auto relative px-10">
                    <div className="absolute top-[30px] left-0 w-full h-[3px] bg-slate-50 z-0 rounded-full">
                        <div className="absolute top-0 left-0 w-4/5 h-full bg-gradient-to-r from-teal-500/10 via-teal-500/20 to-teal-500/10 rounded-full shadow-[0_0_15px_rgba(20,184,166,0.1)]"></div>
                    </div>

                    {[
                        { label: 'Applied', count: '4,820', icon: 'login', active: true },
                        { label: 'Under Review', count: '1,420', icon: 'analytics', active: true },
                        { label: 'Shortlisted', count: '620', icon: 'verified', active: true },
                        { label: 'Interview', count: '210', icon: 'forum', active: false },
                        { label: 'Hired', count: '95', icon: 'done_all', highlight: true }
                    ].map((step, i) => (
                        <div key={i} className="flex flex-col items-center gap-5 relative z-10 transition-all hover:scale-105 duration-300">
                            <div className={`w-14 h-14 rounded-[20px] flex items-center justify-center transition-all duration-300 border ${step.highlight ? 'bg-slate-900 border-slate-800 shadow-2xl shadow-slate-200' :
                                step.active ? 'bg-white border-teal-100 shadow-xl shadow-teal-500/5' : 'bg-slate-50 border-slate-50 opacity-40 grayscale'
                                }`}>
                                <span className={`material-symbols-outlined text-[24px] ${step.highlight ? 'text-white' :
                                    step.active ? 'text-teal-600' : 'text-slate-300'
                                    }`}>{step.icon}</span>
                            </div>
                            <div className="text-center">
                                <p className={`text-sm font-black uppercase tracking-tighter leading-none mb-1 ${step.active || step.highlight ? 'text-slate-900' : 'text-slate-300'}`}>{step.count}</p>
                                <p className="text-[0.875rem] font-black text-slate-400 uppercase tracking-[0.2em] leading-none">{step.label}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* SaaS Filter Section */}
            <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden mb-8">
                <div className="p-6 flex flex-wrap items-center gap-4 bg-white">
                    <div className="relative flex-1 min-w-[320px]">
                        <span className="material-symbols-outlined absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 text-[20px]">search</span>
                        <input
                            className="w-full bg-slate-50 border-none rounded-2xl py-4 pl-14 pr-4 text-[1rem] font-bold text-slate-700 placeholder:text-slate-400 focus:ring-2 focus:ring-teal-500/10 transition-all shadow-inner"
                            placeholder="Search by applicant name, application ID, position, or company"
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>

                    <div className="flex items-center gap-3">
                        <select className="bg-slate-50 border-none rounded-2xl px-5 py-4 text-[0.875rem] font-black text-slate-500 uppercase tracking-widest outline-none min-w-[150px] cursor-pointer hover:bg-slate-100 transition-all shadow-sm">
                            <option>All Categories</option>
                            <option>Engineering</option>
                            <option>Design</option>
                        </select>
                        <button className="w-12 h-12 flex items-center justify-center bg-slate-50 hover:bg-slate-100 text-slate-400 rounded-2xl transition-all border border-transparent hover:border-slate-100 shadow-sm">
                            <span className="material-symbols-outlined text-[20px]">calendar_month</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="bg-white rounded-[40px] border border-slate-100 shadow-sm overflow-hidden mb-10 min-h-[400px]">
                <div className="px-8 flex gap-8 border-b border-slate-50 bg-slate-50/30">
                    {tabs.map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`py-5 text-[11px] font-black uppercase tracking-widest transition-all relative ${activeTab === tab
                                ? 'text-[#0D9488]'
                                : 'text-slate-400 hover:text-slate-600'
                                }`}
                        >
                            {tab}
                            {activeTab === tab && (
                                <motion.div layoutId="appTab" className="absolute bottom-0 left-0 w-full h-[3px] bg-[#0D9488] rounded-t-full shadow-[0_-2px_6px_rgba(13,148,136,0.3)]" />
                            )}
                        </button>
                    ))}
                </div>

                <div className="overflow-x-auto overflow-y-hidden">
                    {filteredApps.length > 0 ? (
                        <table className="w-full text-left">
                            <thead className="bg-[#F8FAFC] text-[#64748B] text-sm font-semibold border-b border-slate-50">
                                <tr>
                                    <th className="px-8 py-5">Applicant</th>
                                    <th className="px-8 py-5">Position</th>
                                    <th className="px-8 py-5">Match Score</th>
                                    <th className="px-8 py-5">Stage</th>
                                    <th className="px-8 py-5 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {filteredApps.map((app) => (
                                    <tr key={app.id} onClick={() => setSelectedApp(app)} className="group hover:bg-[#F1F7F6]/20 transition-all cursor-pointer">
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-4">
                                                <div className="relative">
                                                    <img src={app.avatar} alt={app.name} className="w-10 h-10 rounded-xl object-cover shadow-sm ring-1 ring-slate-100 group-hover:ring-teal-200" />
                                                    <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-teal-500 border-[3px] border-white rounded-full"></div>
                                                </div>
                                                <div>
                                                    <p className="text-sm font-black text-slate-900 group-hover:text-teal-600 transition-colors uppercase tracking-tight">{app.name}</p>
                                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{app.id}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <p className="text-[11px] font-black text-slate-700 uppercase tracking-tight">{app.internship}</p>
                                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-[0.15em]">{app.company}</p>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-3">
                                                <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden shadow-inner flex-shrink-0">
                                                    <div className="h-full bg-teal-500" style={{ width: app.match }}></div>
                                                </div>
                                                <span className="text-[11px] font-black text-slate-900">{app.match}</span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border transition-all ${app.status === 'Interviewed' ? 'bg-blue-50 text-blue-600 border-blue-100' :
                                                app.status === 'Shortlisted' ? 'bg-teal-50 text-teal-600 border-teal-100' :
                                                    'bg-orange-50 text-orange-600 border-orange-100'
                                                }`}>
                                                {app.status}
                                            </span>
                                        </td>
                                        <td className="px-8 py-6 text-right">
                                            <div className="flex justify-end gap-2">
                                                <button title="View details" className="w-10 h-10 rounded-xl hover:bg-white text-slate-200 hover:text-teal-500 transition-all border border-transparent hover:border-slate-100 flex items-center justify-center group/btn shadow-sm">
                                                    <span className="material-symbols-outlined text-[20px]">visibility</span>
                                                </button>
                                                <button title="Download CV" className="w-10 h-10 rounded-xl hover:bg-white text-slate-200 hover:text-teal-500 transition-all border border-transparent hover:border-slate-100 flex items-center justify-center group/btn shadow-sm">
                                                    <span className="material-symbols-outlined text-[20px]">download</span>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <div className="h-80 flex flex-col items-center justify-center text-center p-12">
                            <div className="w-20 h-20 bg-slate-50 rounded-[30px] flex items-center justify-center mb-6 shadow-inner ring-1 ring-slate-100">
                                <span className="material-symbols-outlined text-[40px] text-slate-200">person_search</span>
                            </div>
                            <h4 className="text-sm font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Ingress Pool Empty</h4>
                            <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest max-w-[280px]">No applicant nodes found in the current transmission registry.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* DETAIL DRAWER */}
            <AnimatePresence>
                {selectedApp && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-[100]"
                            onClick={() => setSelectedApp(null)}
                        />
                        <motion.div
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                            className="fixed top-0 right-0 w-[550px] h-full bg-white shadow-2xl z-[101] flex flex-col border-l border-slate-100"
                        >
                            <div className="p-10 border-b border-slate-50 flex justify-between items-center bg-[#F8FAFC]">
                                <div>
                                    <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter leading-none mb-1">Application Details</h2>
                                    <p className="text-[10px] font-black text-teal-600 uppercase tracking-[0.2em]">Review progress and status</p>
                                </div>
                                <button onClick={() => setSelectedApp(null)} className="w-12 h-12 flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-white rounded-2xl transition-all shadow-sm">
                                    <span className="material-symbols-outlined">close</span>
                                </button>
                            </div>

                            <div className="flex-1 overflow-y-auto custom-scrollbar p-10">
                                <div className="flex flex-col items-center text-center mb-12 relative">
                                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-48 bg-teal-500/5 blur-[80px] rounded-full -z-10"></div>
                                    <div className="w-32 h-32 rounded-[40px] ring-[12px] ring-slate-50 overflow-hidden shadow-2xl mb-6 transition-transform hover:scale-105 duration-500">
                                        <img src={selectedApp.avatar} alt={selectedApp.name} className="w-full h-full object-cover" />
                                    </div>
                                    <h3 className="text-3xl font-black text-slate-900 mb-1 leading-none uppercase tracking-tighter">{selectedApp.name}</h3>
                                    <p className="text-[11px] font-black text-slate-400 mb-8 uppercase tracking-[0.3em]">Qualified Candidate Node</p>

                                    <div className="grid grid-cols-3 gap-3 w-full">
                                        <div className="p-4 bg-teal-50/50 rounded-2xl border border-teal-100 flex flex-col items-center group cursor-default shadow-sm">
                                            <span className="text-xl font-black text-teal-600 leading-none mb-1 group-hover:scale-110 transition-transform">{selectedApp.match}</span>
                                            <span className="text-[8px] font-black text-teal-700 uppercase tracking-widest">Match Score</span>
                                        </div>
                                        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col items-center group cursor-default shadow-sm">
                                            <span className="text-xl font-black text-slate-900 leading-none mb-1 group-hover:scale-110 transition-transform">04h</span>
                                            <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Response</span>
                                        </div>
                                        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col items-center group cursor-default shadow-sm">
                                            <span className="material-symbols-outlined text-slate-600 mb-1 leading-none group-hover:scale-110 transition-transform">cloud_download</span>
                                            <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Résumé</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-12">
                                    <div>
                                        <h4 className="text-[11px] font-black text-slate-300 uppercase tracking-widest mb-6 flex items-center gap-3">
                                            MISSION CORRELATION
                                            <div className="h-[2px] flex-1 bg-slate-50"></div>
                                        </h4>
                                        <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100 relative group">
                                            <div className="absolute top-4 right-4 w-10 h-10 bg-white rounded-xl flex items-center justify-center text-teal-500 shadow-sm opacity-0 group-hover:opacity-100 transition-all">
                                                <span className="material-symbols-outlined text-[20px]">open_in_new</span>
                                            </div>
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Target Internship</p>
                                            <h5 className="text-lg font-black text-slate-900 uppercase tracking-tight mb-1">{selectedApp.internship}</h5>
                                            <p className="text-xs font-bold text-teal-600 uppercase tracking-widest">{selectedApp.company}</p>
                                        </div>
                                    </div>

                                    <div>
                                        <h4 className="text-[11px] font-black text-slate-300 uppercase tracking-widest mb-6 flex items-center gap-3">
                                            PIPELINE GOVERNANCE
                                            <div className="h-[2px] flex-1 bg-slate-50"></div>
                                        </h4>
                                        <div className="grid grid-cols-2 gap-4">
                                            <button
                                                onClick={() => handleStatusUpdate(selectedApp.id, 'Shortlisted')}
                                                className={`p-5 rounded-3xl border-2 transition-all flex flex-col items-center gap-3 group/opt ${selectedApp.status === 'Shortlisted' ? 'bg-teal-50 border-teal-500 text-teal-600 shadow-lg shadow-teal-500/10' : 'bg-white border-slate-100 hover:border-teal-200 text-slate-400'}`}
                                            >
                                                <span className={`material-symbols-outlined text-[24px] ${selectedApp.status === 'Shortlisted' ? 'text-teal-600' : 'group-hover/opt:text-teal-500'}`}>verified</span>
                                                <span className="text-[10px] font-black uppercase tracking-widest">Shortlist</span>
                                            </button>
                                            <button
                                                onClick={() => handleStatusUpdate(selectedApp.id, 'Interviewed')}
                                                className={`p-5 rounded-3xl border-2 transition-all flex flex-col items-center gap-3 group/opt ${selectedApp.status === 'Interviewed' ? 'bg-blue-50 border-blue-500 text-blue-600 shadow-lg shadow-blue-500/10' : 'bg-white border-slate-100 hover:border-blue-200 text-slate-400'}`}
                                            >
                                                <span className={`material-symbols-outlined text-[24px] ${selectedApp.status === 'Interviewed' ? 'text-blue-600' : 'group-hover/opt:text-blue-500'}`}>forum</span>
                                                <span className="text-[10px] font-black uppercase tracking-widest">Interview</span>
                                            </button>
                                            <button
                                                onClick={() => handleStatusUpdate(selectedApp.id, 'Hired')}
                                                className={`col-span-2 p-5 rounded-3xl border-2 transition-all flex items-center justify-center gap-4 group/opt ${selectedApp.status === 'Hired' ? 'bg-slate-900 border-slate-900 text-white shadow-xl' : 'bg-white border-slate-100 hover:border-slate-900 text-slate-400 hover:text-slate-900'}`}
                                            >
                                                <span className="material-symbols-outlined text-[24px]">task_alt</span>
                                                <span className="text-[11px] font-black uppercase tracking-widest tracking-[0.2em]">Authorize Placement</span>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="p-10 bg-slate-50 border-t border-slate-100 flex gap-4">
                                <button
                                    onClick={() => handleStatusUpdate(selectedApp.id, 'Rejected')}
                                    className="flex-1 py-4 bg-white border border-rose-100 text-rose-500 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-rose-50 transition-all flex items-center justify-center gap-2"
                                >
                                    <span className="material-symbols-outlined text-[18px]">cancel</span>
                                    Terminate
                                </button>
                                <button className="flex-[2] py-4 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl shadow-slate-200">
                                    Send Transmission
                                </button>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Applications;
