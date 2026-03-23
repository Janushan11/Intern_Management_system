import React, { useState } from 'react';
import { useEngagement } from '../components/common/GlobalEngagement';
import { motion, AnimatePresence } from 'framer-motion';

const InternshipPosts = () => {
    const { showToast } = useEngagement();
    const [activeTab, setActiveTab] = useState('All Listings');
    const [selectedPost, setSelectedPost] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');

    // Form State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingPost, setEditingPost] = useState(null);
    const [formErrors, setFormErrors] = useState({});
    const [formData, setFormData] = useState({
        title: '',
        company: '',
        category: 'Technology',
        location: '',
        type: 'Full-time',
        description: '',
        deadline: ''
    });

    const metrics = [
        { label: 'TOTAL LISTINGS', value: '1,284', trend: '+5% this month', icon: 'list_alt', color: 'text-blue-500', bg: 'bg-blue-50' },
        { label: 'ACTIVE POSTS', value: '856', trend: 'Directly Live', icon: 'check_circle', color: 'text-emerald-500', bg: 'bg-emerald-50' },
        { label: 'PENDING REVIEW', value: '42', trend: 'Requires Action', icon: 'hourglass_empty', color: 'text-orange-500', bg: 'bg-orange-50' },
        { label: 'FLAGGED NODES', value: '08', trend: 'System Alert', icon: 'flag', color: 'text-rose-500', bg: 'bg-rose-50' },
    ];

    const [posts, setPosts] = useState([
        {
            id: 'IP-2041',
            company: 'Google Cloud',
            title: 'Cloud Architect Intern',
            category: 'Tech / Cloud',
            location: 'Remote',
            type: 'Full-time',
            applicants: 124,
            posted: 'Oct 20, 2023',
            status: 'Active',
            logo: 'https://logo.clearbit.com/google.com'
        },
        {
            id: 'IP-2042',
            company: 'Microsoft',
            title: 'Frontend Developer',
            category: 'Tech / Web',
            location: 'Redmond, WA',
            type: 'Hybrid',
            applicants: 56,
            posted: 'Oct 22, 2023',
            status: 'Pending',
            logo: 'https://logo.clearbit.com/microsoft.com'
        },
        {
            id: 'IP-2043',
            company: 'Meta',
            title: 'UI/UX Designer',
            category: 'Design',
            location: 'Menlo Park, CA',
            type: 'On-site',
            applicants: 89,
            posted: 'Oct 18, 2023',
            status: 'Active',
            logo: 'https://logo.clearbit.com/meta.com'
        }
    ]);

    const tabs = ['All Listings', 'Active', 'Pending', 'Expired'];

    const validateForm = () => {
        const errors = {};
        if (!formData.title.trim()) errors.title = 'Listing title is required';
        if (!formData.company.trim()) errors.company = 'Sponsoring company is required';
        if (!formData.location.trim()) errors.location = 'Operational location is required';
        if (!formData.description.trim()) errors.description = 'Project description is required';

        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSavePost = (e) => {
        e.preventDefault();
        if (!validateForm()) {
            showToast('Deployment parameters incomplete', 'error', 'Validation failed');
            return;
        }

        if (editingPost) {
            showToast(`Listing ${formData.title} synchronized`, 'success', 'Internship updated');
        } else {
            showToast(`New internship ${formData.title} deployed to registry`, 'success', 'Internship created');
        }

        setIsModalOpen(false);
        setEditingPost(null);
        setFormData({ title: '', company: '', category: 'Technology', location: '', type: 'Full-time', description: '', deadline: '' });
        setFormErrors({});
    };

    const openCreateModal = () => {
        setEditingPost(null);
        setFormData({ title: '', company: '', category: 'Technology', location: '', type: 'Full-time', description: '', deadline: '' });
        setFormErrors({});
        setIsModalOpen(true);
    };

    const openEditModal = (post) => {
        setEditingPost(post);
        setFormData({
            title: post.title,
            company: post.company,
            category: post.category,
            location: post.location,
            type: post.type,
            description: 'Advanced engineering and cloud integration project focusing on scalable infrastructure.',
            deadline: '2024-12-31'
        });
        setFormErrors({});
        setIsModalOpen(true);
        setSelectedPost(null);
    };

    const filteredPosts = posts.filter(post => {
        const matchesSearch = post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            post.company.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesTab = activeTab === 'All Listings' || post.status === activeTab;
        return matchesSearch && matchesTab;
    });

    return (
        <div className="w-full animate-in fade-in duration-700">
            {/* LARGE COMMAND HEADER */}
            <div className="mb-10">
                <h1 className="text-6xl font-black text-slate-900 tracking-tighter mb-2 uppercase leading-[0.8] animate-in slide-in-from-left duration-700">INTERNSHIP NODES</h1>
                <p className="text-slate-400 font-black text-[10px] uppercase tracking-[0.3em] ml-1">Lifecycle Management and Placement Governance</p>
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
                <div className="p-6 flex flex-wrap items-center gap-4 bg-white">
                    <div className="relative flex-1 min-w-[320px]">
                        <span className="material-symbols-outlined absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 text-[20px]">search</span>
                        <input
                            className="w-full bg-slate-50 border-none rounded-2xl py-3.5 pl-14 pr-4 text-xs font-bold text-slate-700 placeholder:text-slate-400 focus:ring-2 focus:ring-teal-500/10 transition-all shadow-inner"
                            placeholder="Identify mission-critical listings or sponsors..."
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <button
                        onClick={openCreateModal}
                        className="flex items-center gap-2 bg-[#0D9488] hover:bg-[#0F766E] text-white font-black px-6 py-3 rounded-2xl text-[10px] uppercase tracking-[0.15em] shadow-[0_10px_20px_-5px_rgba(13,148,136,0.3)] transition-all hover:scale-[1.02] active:scale-95 group"
                    >
                        <span className="material-symbols-outlined text-[18px] group-hover:rotate-90 transition-transform">add</span>
                        Deploy New Node
                    </button>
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
                                <motion.div layoutId="postTab" className="absolute bottom-0 left-0 w-full h-[3px] bg-[#0D9488] rounded-t-full shadow-[0_-2px_6px_rgba(13,148,136,0.3)]" />
                            )}
                        </button>
                    ))}
                </div>

                <div className="overflow-x-auto overflow-y-hidden">
                    {filteredPosts.length > 0 ? (
                        <table className="w-full text-left">
                            <thead className="bg-[#F8FAFC] text-slate-400 text-[10px] font-black tracking-[0.2em] border-b border-slate-50 uppercase">
                                <tr>
                                    <th className="px-8 py-5">LISTING IDENTIFIER</th>
                                    <th className="px-8 py-5">SECTOR</th>
                                    <th className="px-8 py-5">TRACTION</th>
                                    <th className="px-8 py-5 text-right">SYSTEM ACTION</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {filteredPosts.map((post) => (
                                    <tr key={post.id} onClick={() => setSelectedPost(post)} className="group hover:bg-[#F1F7F6]/20 transition-all cursor-pointer">
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 rounded-xl bg-white shadow-sm border border-slate-100 flex items-center justify-center overflow-hidden p-2 group-hover:border-teal-200 transition-all">
                                                    <img
                                                        src={post.logo}
                                                        alt={post.company}
                                                        className="w-full h-full object-contain grayscale group-hover:grayscale-0 transition-all"
                                                        onError={(e) => { e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(post.company)}&background=F8FAFC&color=CBD5E1&bold=true&size=128`; e.target.className = "w-full h-full object-cover rounded-lg rotate-12 opacity-50"; }}
                                                    />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-black text-slate-900 group-hover:text-teal-600 transition-colors uppercase tracking-tight">{post.title}</p>
                                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{post.company} · {post.location}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <span className="px-2.5 py-1 bg-slate-50 text-slate-500 rounded-lg border border-slate-100 text-[9px] font-black uppercase tracking-widest group-hover:bg-slate-900 group-hover:text-white transition-all">
                                                {post.category}
                                            </span>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-3">
                                                <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden shadow-inner flex-shrink-0">
                                                    <div className="h-full bg-teal-500" style={{ width: `${(post.applicants / 150) * 100}%` }}></div>
                                                </div>
                                                <span className="text-[11px] font-black text-slate-900">{post.applicants} <span className="text-slate-400 text-[9px] uppercase ml-1">Nodes</span></span>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 text-right">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        const newStatus = post.status === 'Active' ? 'Expired' : 'Active';
                                                        setPosts(posts.map(p => p.id === post.id ? { ...p, status: newStatus } : p));
                                                        showToast(`Node ${post.id} status updated to ${newStatus}`, 'info');
                                                    }}
                                                    className={`w-10 h-10 rounded-xl transition-all border flex items-center justify-center group/btn shadow-sm ${post.status === 'Active' ? 'bg-teal-50 text-teal-600 border-teal-100 hover:bg-teal-100' : 'bg-slate-50 text-slate-400 border-slate-100 hover:bg-slate-200'}`}
                                                    title={post.status === 'Active' ? 'Deactivate Node' : 'Activate Node'}
                                                >
                                                    <span className={`material-symbols-outlined text-[18px] ${post.status === 'Active' ? 'filled-icon' : ''}`}>
                                                        {post.status === 'Active' ? 'toggle_on' : 'toggle_off'}
                                                    </span>
                                                </button>
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); openEditModal(post); }}
                                                    className="w-10 h-10 rounded-xl hover:bg-white text-slate-200 hover:text-[#0D9488] transition-all border border-transparent hover:border-slate-100 flex items-center justify-center group/btn shadow-sm"
                                                    title="Synchronize Node"
                                                >
                                                    <span className="material-symbols-outlined text-[20px]">edit_square</span>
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
                                <span className="material-symbols-outlined text-[40px] text-slate-200">post_add</span>
                            </div>
                            <h4 className="text-sm font-black text-slate-400 uppercase tracking-[0.2em] mb-2">Registry Search Null</h4>
                            <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest max-w-[280px]">No internship nodes match the specified filtration criteria.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* DETAIL DRAWER */}
            <AnimatePresence>
                {selectedPost && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-[100]"
                            onClick={() => setSelectedPost(null)}
                        />
                        <motion.div
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                            className="fixed top-0 right-0 w-[500px] h-full bg-white shadow-2xl z-[101] flex flex-col border-l border-slate-100"
                        >
                            <div className="p-10 border-b border-slate-50 flex justify-between items-center bg-[#F8FAFC]">
                                <div>
                                    <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter leading-none mb-1">NODE SPECIFICATION</h2>
                                    <p className="text-[10px] font-black text-teal-600 uppercase tracking-[0.2em]">Deployment Details</p>
                                </div>
                                <button onClick={() => setSelectedPost(null)} className="w-12 h-12 flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-white rounded-2xl transition-all shadow-sm">
                                    <span className="material-symbols-outlined">close</span>
                                </button>
                            </div>

                            <div className="flex-1 overflow-y-auto custom-scrollbar p-10">
                                <div className="flex flex-col items-center text-center mb-12">
                                    <div className="w-24 h-24 rounded-[32px] bg-white shadow-xl border border-slate-50 p-4 mb-6 ring-8 ring-slate-50/50">
                                        <img src={selectedPost.logo} alt={selectedPost.company} className="w-full h-full object-contain" />
                                    </div>
                                    <h3 className="text-3xl font-black text-slate-900 mb-1 uppercase tracking-tighter leading-tight">{selectedPost.title}</h3>
                                    <p className="text-[11px] font-black text-teal-600 mb-8 uppercase tracking-[0.3em]">{selectedPost.company} · MISSION NODE</p>
                                    <div className="flex gap-3">
                                        <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest border ${selectedPost.status === 'Active' ? 'bg-teal-50 text-teal-600 border-teal-100' : 'bg-orange-50 text-orange-600 border-orange-100'}`}>
                                            {selectedPost.status} STATUS
                                        </span>
                                        <span className="px-4 py-1.5 bg-blue-50 text-blue-600 text-[10px] font-black uppercase tracking-widest rounded-xl border border-blue-100">ID: {selectedPost.id}</span>
                                    </div>
                                </div>

                                <div className="space-y-10">
                                    <div className="grid grid-cols-2 gap-6">
                                        <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100">
                                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter mb-1">Sector Authority</p>
                                            <p className="text-sm font-black text-slate-900 uppercase">{selectedPost.category}</p>
                                        </div>
                                        <div className="p-5 bg-slate-50 rounded-2xl border border-slate-100">
                                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter mb-1">Work Mobility</p>
                                            <p className="text-sm font-black text-slate-900 uppercase">{selectedPost.type}</p>
                                        </div>
                                    </div>

                                    <div>
                                        <h4 className="text-[11px] font-black text-slate-300 uppercase tracking-widest mb-4 flex items-center gap-3">
                                            PROJECT SYNOPSIS
                                            <div className="h-[2px] flex-1 bg-slate-50"></div>
                                        </h4>
                                        <p className="text-sm text-slate-600 font-bold leading-relaxed uppercase tracking-tight">
                                            High-impact operational node focusing on large-scale infrastructure and distributed systems. Requires immediate deployment authorization.
                                        </p>
                                    </div>

                                    <div>
                                        <h4 className="text-[11px] font-black text-slate-300 uppercase tracking-widest mb-4 flex items-center gap-3">
                                            GOVERNANCE ACTIONS
                                            <div className="h-[2px] flex-1 bg-slate-50"></div>
                                        </h4>
                                        <div className="flex flex-col gap-4">
                                            <button
                                                onClick={() => {
                                                    setPosts(posts.filter(p => p.id !== selectedPost.id));
                                                    setSelectedPost(null);
                                                    showToast(`Listing ${selectedPost.id} terminated from registry`, 'warning', 'Internship removed');
                                                }}
                                                className="w-full p-4 bg-rose-50 hover:bg-rose-100 text-rose-500 rounded-2xl border border-rose-100 transition-all flex items-center gap-4 group/btn"
                                            >
                                                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm">
                                                    <span className="material-symbols-outlined">delete_sweep</span>
                                                </div>
                                                <div className="text-left">
                                                    <p className="text-[10px] font-black uppercase tracking-widest leading-none mb-1">Shutdown Node</p>
                                                    <p className="text-[9px] font-bold opacity-60 uppercase">Permanent extraction from live system</p>
                                                </div>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="p-10 bg-slate-50 border-t border-slate-100 flex gap-4">
                                <button
                                    onClick={() => openEditModal(selectedPost)}
                                    className="flex-1 py-4 bg-white hover:bg-slate-100 text-slate-900 text-xs font-black rounded-2xl border border-slate-100 shadow-sm transition-all uppercase tracking-widest"
                                >
                                    Modify Credentials
                                </button>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            {/* CREATE / EDIT MODAL */}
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
                            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-[650px] bg-white rounded-[48px] shadow-2xl z-[201] overflow-hidden flex flex-col border border-slate-100"
                        >
                            <div className="p-10 border-b border-slate-50 flex justify-between items-center bg-[#F8FAFC]">
                                <div>
                                    <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tighter leading-none mb-1">
                                        {editingPost ? 'SYNCHRONIZE NODE' : 'DEPLOY NEW NODE'}
                                    </h2>
                                    <p className="text-[10px] font-black text-teal-600 uppercase tracking-[0.3em]">{editingPost ? 'Modifying Live Registry Data' : 'Initializing Lifecycle Parameters'}</p>
                                </div>
                                <button onClick={() => setIsModalOpen(false)} className="w-12 h-12 flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-white rounded-2xl transition-all shadow-sm">
                                    <span className="material-symbols-outlined">close</span>
                                </button>
                            </div>

                            <div className="p-10 space-y-8 max-h-[70vh] overflow-y-auto custom-scrollbar">
                                <form onSubmit={handleSavePost} className="grid grid-cols-2 gap-8">
                                    <div className="col-span-2 space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Listing Designation</label>
                                        <input
                                            value={formData.title}
                                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                            className={`w-full bg-slate-50 border-2 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700 outline-none transition-all ${formErrors.title ? 'border-rose-100 ring-4 ring-rose-50' : 'border-transparent focus:border-teal-500/20 focus:ring-4 focus:ring-teal-500/10'}`}
                                            placeholder="e.g. SYSTEMS ARCHITECT INTERN"
                                        />
                                        {formErrors.title && <p className="text-[9px] font-black text-rose-500 uppercase tracking-widest mt-2 ml-2">{formErrors.title}</p>}
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Mission Sponsor</label>
                                        <input
                                            value={formData.company}
                                            onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                                            className={`w-full bg-slate-50 border-2 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700 outline-none transition-all ${formErrors.company ? 'border-rose-100 ring-4 ring-rose-50' : 'border-transparent focus:border-teal-500/20'}`}
                                            placeholder="SPONSORING ENTITY"
                                        />
                                        {formErrors.company && <p className="text-[9px] font-black text-rose-500 uppercase tracking-widest mt-2 ml-2">{formErrors.company}</p>}
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Operational Hub</label>
                                        <input
                                            value={formData.location}
                                            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                            className={`w-full bg-slate-50 border-2 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700 outline-none transition-all ${formErrors.location ? 'border-rose-100 ring-4 ring-rose-50' : 'border-transparent focus:border-teal-500/20'}`}
                                            placeholder="GEOGRAPHIC PARAMETER"
                                        />
                                        {formErrors.location && <p className="text-[9px] font-black text-rose-500 uppercase tracking-widest mt-2 ml-2">{formErrors.location}</p>}
                                    </div>

                                    <div className="col-span-2 space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Technical Summary</label>
                                        <textarea
                                            value={formData.description}
                                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                            rows="4"
                                            className={`w-full bg-slate-50 border-2 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700 outline-none transition-all resize-none ${formErrors.description ? 'border-rose-100 ring-4 ring-rose-50' : 'border-transparent focus:border-teal-500/20'}`}
                                            placeholder="NODE SCOPE AND CORE OBJECTIVES..."
                                        />
                                        {formErrors.description && <p className="text-[9px] font-black text-rose-500 uppercase tracking-widest mt-2 ml-2">{formErrors.description}</p>}
                                    </div>

                                    <div className="col-span-2 flex items-center gap-3 p-5 bg-teal-50/50 rounded-2xl border border-teal-100/50">
                                        <span className="material-symbols-outlined text-teal-600 text-[20px]">security_update_good</span>
                                        <p className="text-[9px] font-black text-teal-700 uppercase tracking-[0.2em]">Deployment requires direct validation from the core security module before live synchronization.</p>
                                    </div>
                                </form>
                            </div>

                            <div className="p-10 bg-slate-50 border-t border-slate-100 flex gap-4">
                                <button
                                    onClick={() => setIsModalOpen(false)}
                                    className="flex-1 py-5 bg-white hover:bg-slate-100 text-slate-500 text-xs font-black rounded-3xl border border-slate-100 transition-all uppercase tracking-widest"
                                >
                                    Abort Deployment
                                </button>
                                <button
                                    onClick={handleSavePost}
                                    className="flex-[2] py-5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-black rounded-3xl shadow-xl shadow-slate-200 transition-all active:scale-95 uppercase tracking-widest"
                                >
                                    {editingPost ? 'Synchronize Repository' : 'Authorize Deployment'}
                                </button>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
};

export default InternshipPosts;
