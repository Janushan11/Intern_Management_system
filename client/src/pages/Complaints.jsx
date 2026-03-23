import React, { useState } from 'react';
<<<<<<< Updated upstream
=======
import { useAuth } from '../context/AuthContext';
import { getFeedback, deleteFeedback } from '../services/api';
>>>>>>> Stashed changes
import { useEngagement } from '../components/common/GlobalEngagement';
import { motion, AnimatePresence } from 'framer-motion';

const Complaints = () => {
    const { showToast } = useEngagement();
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [selectedTicket, setSelectedTicket] = useState(null);
<<<<<<< Updated upstream
=======
    const [loading, setLoading] = useState(true);
    const [tickets, setTickets] = useState([]);

    const fetchFeedbackSnapshot = async () => {
        try {
            const { data } = await getFeedback();
            // Map Prawin feedback to Janushan ticket UI
            const mapped = data.map(f => ({
                id: f._id,
                user: f.intern?.name || 'Anonymous',
                type: 'Intern',
                category: `Rating: ${f.rating}/5`,
                subject: f.content,
                date: new Date(f.createdAt).toLocaleDateString(),
                priority: f.rating <= 2 ? 'High' : (f.rating === 3 ? 'Medium' : 'Low'),
                status: 'Open',
                avatar: `https://i.pravatar.cc/150?u=${f._id}`,
                raw: f
            }));
            setTickets(mapped);
        } catch (err) {
            showToast('Failed to fetch feedback stream', 'error', 'Load failed');
        } finally {
            setLoading(false);
        }
    };

    React.useEffect(() => {
        fetchFeedbackSnapshot();
    }, []);
>>>>>>> Stashed changes

    const metrics = [
        { label: 'TOTAL TICKETS', value: '432', trend: '+12 new today', icon: 'confirmation_number', color: 'text-blue-500', bg: 'bg-blue-50' },
        { label: 'OPEN ANOMALIES', value: '84', trend: 'Action Required', icon: 'error_outline', color: 'text-rose-500', bg: 'bg-rose-50' },
        { label: 'IN RESOLUTION', value: '156', trend: 'Handled by Staff', icon: 'published_with_changes', color: 'text-orange-500', bg: 'bg-orange-50' },
        { label: 'RESOLUTION VELOCITY', value: '4.2h', trend: 'Sector Best', icon: 'verified_user', color: 'text-teal-500', bg: 'bg-teal-50' },
    ];

<<<<<<< Updated upstream
    const [tickets, setTickets] = useState([
        {
            id: 'TK-4021',
            user: 'Alice Doe',
            type: 'Intern',
            category: 'System Bug',
            subject: 'Login session auto-expires frequently',
            date: '2 hours ago',
            priority: 'High',
            status: 'Open',
            avatar: 'https://i.pravatar.cc/150?u=alice'
        },
        {
            id: 'TK-4022',
            user: 'Amazon AWS Recruiters',
            type: 'Company',
            category: 'Verification',
            subject: 'Company document verification pending',
            date: '5 hours ago',
            priority: 'Medium',
            status: 'In Progress',
            avatar: 'https://logo.clearbit.com/amazon.com'
        },
        {
            id: 'TK-4023',
            user: 'John Smith',
            type: 'Intern',
            category: 'Content Policy',
            subject: 'Fake internship post reported (Meta Cloud)',
            date: 'Yesterday',
            priority: 'Urgent',
            status: 'Resolved',
            avatar: 'https://i.pravatar.cc/150?u=john'
        }
    ]);

    const handleTicketStatus = (ticketId, newStatus) => {
        setTickets(tickets.map(t => t.id === ticketId ? { ...t, status: newStatus } : t));
        showToast(`Ticket ${ticketId} status transition to ${newStatus} authorized`, 'success');
        if (selectedTicket && selectedTicket.id === ticketId) {
            setSelectedTicket({ ...selectedTicket, status: newStatus });
=======
    const handleTicketStatus = async (ticketId, newStatus) => {
        if (newStatus === 'Resolved') {
            if (!confirm('This will permanently archive the feedback. Proceed?')) return;
            try {
                await deleteFeedback(ticketId);
                showToast('Feedback record archived', 'success', 'Feedback deleted');
                fetchFeedbackSnapshot();
                setSelectedTicket(null);
            } catch (err) {
                showToast('Failed to archive feedback', 'error', 'Delete failed');
            }
        } else {
            showToast('Status transitions for feedback nodes are for UI simulation only', 'info', 'Demo notice');
>>>>>>> Stashed changes
        }
    };

    const filteredTickets = tickets.filter(t => {
        if (selectedCategory === 'All') return true;
        if (selectedCategory === 'Active') return t.status !== 'Resolved';
        return t.status === selectedCategory;
    });

    return (
        <div className="w-full animate-in fade-in duration-700">
            {/* LARGE COMMAND HEADER */}
            <div className="mb-10">
                <h1 className="text-6xl font-black text-slate-900 tracking-tighter mb-2 uppercase leading-[0.8] animate-in slide-in-from-left duration-700">TICKET GOVERNANCE</h1>
                <p className="text-slate-400 font-black text-[10px] uppercase tracking-[0.3em] ml-1">Anomalies and Conflict Resolution Protocol</p>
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
                            <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-teal-50 text-teal-600 border border-teal-100">
                                {m.trend.split(' ')[0]}
                            </span>
                        </div>
                        <div className="relative z-10 transition-transform group-hover:translate-x-1 duration-300">
                            <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] mb-1.5 leading-none">{m.label}</p>
                            <h3 className="text-3xl font-black text-slate-900 leading-none group-hover:text-[#0D9488] transition-colors tracking-tighter">{m.value}</h3>
                        </div>
                    </div>
                ))}
            </div>

            {/* SaaS Filter Section */}
            <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden mb-8">
                <div className="p-6 border-b border-slate-50 flex flex-wrap items-center justify-between gap-4">
                    <div className="relative flex-1 min-w-[320px]">
                        <span className="material-symbols-outlined absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 text-[20px]">search</span>
                        <input
                            className="w-full bg-slate-50 border-none rounded-2xl py-3.5 pl-14 pr-4 text-xs font-bold text-slate-700 placeholder:text-slate-400 focus:ring-2 focus:ring-teal-500/10 transition-all shadow-inner"
                            placeholder="Identify ticket ID, reporter node, or subject anomaly..."
                            type="text"
                        />
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 p-1.5 bg-slate-50 rounded-2xl border border-slate-100 shadow-inner">
                            {['All', 'Active', 'Resolved'].map(cat => (
                                <button
                                    key={cat}
                                    onClick={() => setSelectedCategory(cat)}
                                    className={`px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${selectedCategory === cat ? 'bg-white text-slate-900 shadow-md border border-slate-100' : 'text-slate-400 hover:text-slate-600'}`}
                                >
                                    {cat}
                                </button>
                            ))}
                        </div>

                        <button className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-black px-6 py-3.5 rounded-2xl text-[10px] uppercase tracking-widest transition-all shadow-xl shadow-slate-200 active:scale-95 group">
                            <span className="material-symbols-outlined text-[18px] group-hover:scale-110 transition-transform">add_task</span>
                            Log Anomaly
                        </button>
                    </div>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="bg-white rounded-[40px] border border-slate-100 shadow-sm overflow-hidden mb-10 min-h-[400px]">
                <div className="overflow-x-auto overflow-y-hidden">
                    <table className="w-full text-left">
                        <thead className="bg-[#F8FAFC] text-slate-400 text-[10px] font-black tracking-[0.2em] border-b border-slate-50 uppercase">
                            <tr>
                                <th className="px-8 py-5">REPORTER NODE</th>
                                <th className="px-8 py-5">ANOMALY CONTEXT</th>
                                <th className="px-8 py-5">VELOCITY</th>
                                <th className="px-8 py-5">PRIORITY</th>
                                <th className="px-8 py-5">LIFECYCLE</th>
                                <th className="px-8 py-5 text-right">SYSTEM ACTION</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {filteredTickets.map((t) => (
                                <tr key={t.id} onClick={() => setSelectedTicket(t)} className="group hover:bg-[#F1F7F6]/20 transition-all cursor-pointer">
                                    <td className="px-8 py-6">
                                        <div className="flex items-center gap-4">
                                            <div className="relative">
                                                <img src={t.avatar} alt={t.user} className="w-10 h-10 rounded-xl object-cover shadow-sm ring-1 ring-slate-100 group-hover:ring-rose-200 transition-all" />
                                                <div className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 border-[3px] border-white rounded-full ${t.status === 'Open' ? 'bg-rose-500 animate-pulse' : 'bg-teal-500'}`}></div>
                                            </div>
                                            <div>
                                                <p className="text-sm font-black text-slate-900 group-hover:text-rose-600 transition-colors uppercase tracking-tight">{t.user}</p>
                                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t.id} · {t.type}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <p className="text-[11px] font-black text-slate-700 uppercase tracking-tight leading-tight mb-1 line-clamp-1">{t.subject}</p>
                                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest underline decoration-slate-200 underline-offset-4">{t.category}</p>
                                    </td>
                                    <td className="px-8 py-6">
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic">{t.date}</span>
                                    </td>
                                    <td className="px-8 py-6">
                                        <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border transition-all ${t.priority === 'Urgent' ? 'bg-rose-50 text-rose-600 border-rose-100 shadow-sm' :
                                            t.priority === 'High' ? 'bg-orange-50 text-orange-600 border-orange-100 shadow-sm' :
                                                'bg-blue-50 text-blue-600 border-blue-100 shadow-sm'
                                            }`}>
                                            {t.priority}
                                        </span>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-2 h-2 rounded-full ${t.status === 'Open' ? 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.5)]' :
                                                t.status === 'In Progress' ? 'bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.5)]' :
                                                    'bg-teal-500 shadow-[0_0_8px_rgba(20,184,166,0.5)]'
                                                }`}></div>
                                            <span className="text-[10px] font-black uppercase text-slate-900 tracking-widest uppercase">{t.status}</span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6 text-right">
                                        <button className="w-10 h-10 rounded-xl hover:bg-white text-slate-200 hover:text-rose-500 transition-all border border-transparent hover:border-slate-100 flex items-center justify-center group/btn shadow-sm">
                                            <span className="material-symbols-outlined text-[20px]">lan</span>
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="px-8 py-5 border-t border-slate-50 flex justify-between items-center text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-50/20">
                    <p>TOTAL DISCOVERED ANOMALIES: <span className="text-slate-900">{tickets.length}</span> ACTIVE NODES</p>
                    <div className="flex gap-3">
                        <button className="px-4 py-2 border border-slate-100 bg-white rounded-xl hover:bg-slate-50 transition-all opacity-50 uppercase shadow-xs group" disabled>PREV</button>
                        <button className="px-4 py-2 border border-slate-100 bg-white rounded-xl hover:bg-slate-50 transition-all uppercase shadow-xs group">NEXT</button>
                    </div>
                </div>
            </div>

            {/* RESOLUTION DRAWER */}
            <AnimatePresence>
                {selectedTicket && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-[100]"
                            onClick={() => setSelectedTicket(null)}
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
                                    <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter leading-none mb-1">TICKET GOVERNANCE</h2>
                                    <p className="text-[10px] font-black text-rose-600 uppercase tracking-[0.2em]">Resolution Protocol</p>
                                </div>
                                <button onClick={() => setSelectedTicket(null)} className="w-12 h-12 flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-white rounded-2xl transition-all shadow-sm">
                                    <span className="material-symbols-outlined">close</span>
                                </button>
                            </div>

                            <div className="flex-1 overflow-y-auto custom-scrollbar p-10">
                                <div className="mb-12 relative">
                                    <div className="absolute top-0 left-0 w-32 h-32 bg-rose-500/5 blur-[60px] rounded-full -z-10"></div>
                                    <div className="flex items-center gap-4 mb-8">
                                        <div className="w-16 h-16 rounded-2xl overflow-hidden shadow-xl ring-4 ring-slate-50">
                                            <img src={selectedTicket.avatar} alt={selectedTicket.user} className="w-full h-full object-cover" />
                                        </div>
                                        <div>
                                            <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tighter leading-none mb-1">{selectedTicket.user}</h3>
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{selectedTicket.id} · {selectedTicket.type} NODE</p>
                                        </div>
                                    </div>

                                    <div className="p-8 bg-slate-50 rounded-[40px] border border-slate-100 relative group overflow-hidden">
                                        <div className="absolute top-0 right-0 w-24 h-24 bg-rose-500/5 blur-3xl -mr-12 -mt-12 rounded-full"></div>
                                        <div className="flex items-center gap-3 mb-6 relative z-10">
                                            <span className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border ${selectedTicket.priority === 'Urgent' ? 'bg-rose-500 text-white border-rose-500' : 'bg-slate-900 text-white border-slate-900 shadow-md'}`}>
                                                {selectedTicket.priority} PRIORITY
                                            </span>
                                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{selectedTicket.category}</span>
                                        </div>
                                        <h4 className="text-xl font-black text-slate-900 mb-4 uppercase tracking-tight leading-tight relative z-10">{selectedTicket.subject}</h4>
                                        <p className="text-sm font-bold text-slate-600 leading-relaxed uppercase tracking-tight relative z-10 opacity-70">
                                            Transmission error detected in core authentication module. Session tokens are failing validation checksums at regular intervals. Requires deep audit of token lifecycle governance.
                                        </p>
                                    </div>
                                </div>

                                <div className="space-y-12">
                                    <div>
                                        <h4 className="text-[11px] font-black text-slate-300 uppercase tracking-widest mb-6 flex items-center gap-3">
                                            RESOLUTION PIPELINE
                                            <div className="h-[2px] flex-1 bg-slate-50"></div>
                                        </h4>
                                        <div className="grid grid-cols-2 gap-4">
                                            <button
                                                onClick={() => handleTicketStatus(selectedTicket.id, 'In Progress')}
                                                className={`p-6 rounded-3xl border-2 transition-all flex flex-col items-center gap-3 group/opt ${selectedTicket.status === 'In Progress' ? 'bg-orange-50 border-orange-500 text-orange-600 shadow-xl shadow-orange-500/10' : 'bg-white border-slate-100 hover:border-orange-200 text-slate-400'}`}
                                            >
                                                <span className={`material-symbols-outlined text-[24px] ${selectedTicket.status === 'In Progress' ? 'text-orange-600' : 'group-hover/opt:text-orange-500'}`}>published_with_changes</span>
                                                <span className="text-[10px] font-black uppercase tracking-widest">Mark Active</span>
                                            </button>
                                            <button
                                                onClick={() => handleTicketStatus(selectedTicket.id, 'Resolved')}
                                                className={`p-6 rounded-3xl border-2 transition-all flex flex-col items-center gap-3 group/opt ${selectedTicket.status === 'Resolved' ? 'bg-teal-50 border-teal-500 text-teal-600 shadow-xl shadow-teal-500/10' : 'bg-white border-slate-100 hover:border-teal-200 text-slate-400'}`}
                                            >
                                                <span className={`material-symbols-outlined text-[24px] ${selectedTicket.status === 'Resolved' ? 'text-teal-600' : 'group-hover/opt:text-teal-500'}`}>task_alt</span>
                                                <span className="text-[10px] font-black uppercase tracking-widest">Close Anomaly</span>
                                            </button>
                                        </div>
                                    </div>

                                    <div>
                                        <h4 className="text-[11px] font-black text-slate-300 uppercase tracking-widest mb-6 flex items-center gap-3">
                                            GOVERNANCE OVERRIDE
                                            <div className="h-[2px] flex-1 bg-slate-50"></div>
                                        </h4>
                                        <button
                                            onClick={() => {
                                                setTickets(tickets.filter(t => t.id !== selectedTicket.id));
                                                setSelectedTicket(null);
                                                showToast(`Ticket ${selectedTicket.id} terminated and purged`, 'error');
                                            }}
                                            className="w-full p-6 bg-slate-900 hover:bg-slate-800 text-white rounded-3xl transition-all flex items-center gap-5 group/btn shadow-2xl shadow-slate-200"
                                        >
                                            <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center backdrop-blur-md">
                                                <span className="material-symbols-outlined text-white">delete_sweep</span>
                                            </div>
                                            <div className="text-left">
                                                <p className="text-[11px] font-black uppercase tracking-widest leading-none mb-1">Purge Anomaly</p>
                                                <p className="text-[9px] font-bold opacity-60 uppercase">Erase all records of this mission failure</p>
                                            </div>
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div className="p-10 bg-slate-50 border-t border-slate-100">
<<<<<<< Updated upstream
                                <button className="w-full py-5 bg-white border-2 border-slate-900 text-slate-900 text-xs font-black rounded-3xl transition-all active:scale-95 uppercase tracking-widest hover:bg-slate-900 hover:text-white">
=======
                                <button
                                    onClick={() => showToast('A reply request has been sent to the feedback reporter.', 'info', 'Reply sent')}
                                    className="w-full py-5 bg-white border-2 border-slate-900 text-slate-900 text-[1rem] font-black rounded-3xl transition-all active:scale-95 uppercase tracking-widest hover:bg-slate-900 hover:text-white"
                                >
>>>>>>> Stashed changes
                                    Request Reporter Clarification
                                </button>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Complaints;
