import React, { useState } from 'react';
<<<<<<< Updated upstream
=======
import { useAuth } from '../context/AuthContext';
import { getBlogs, updateBlog, deleteBlog } from '../services/api';
>>>>>>> Stashed changes
import { useEngagement } from '../components/common/GlobalEngagement';
import { motion, AnimatePresence } from 'framer-motion';

const Blogs = () => {
    const { showToast } = useEngagement();
    const [activeTab, setActiveTab] = useState('Published');
    const [selectedBlog, setSelectedBlog] = useState(null);
<<<<<<< Updated upstream
=======
    const [loading, setLoading] = useState(true);
    const [blogs, setBlogs] = useState([]);

    const fetchBlogsSnapshot = async () => {
        try {
            const { data } = await getBlogs();
            // Map status to Janushan's UI labels
            const mapped = data.map(b => ({
                id: b._id,
                title: b.title,
                author: b.author?.name || 'Unknown',
                date: new Date(b.createdAt).toLocaleDateString(),
                views: b.likes?.length || 0, // Using likes as views proxy for UI
                status: b.status === 'approved' ? 'Published' : (b.status === 'rejected' ? 'Reported' : 'Pending Review'),
                raw: b
            }));
            setBlogs(mapped);
        } catch (err) {
            showToast('Failed to fetch articles', 'error', 'Load failed');
        } finally {
            setLoading(false);
        }
    };

    React.useEffect(() => {
        fetchBlogsSnapshot();
    }, []);
>>>>>>> Stashed changes

    const metrics = [
        { label: 'TOTAL ARTICLES', value: '156', trend: '+4 this week', icon: 'article', color: 'text-blue-500', bg: 'bg-blue-50' },
        { label: 'NODE FEEDBACK', value: '2,842', trend: '98% Positive', icon: 'chat_bubble', color: 'text-emerald-500', bg: 'bg-emerald-50' },
        { label: 'PENDING AUDIT', value: '12', trend: 'Content Moderation', icon: 'visibility', color: 'text-orange-500', bg: 'bg-orange-50' },
        { label: 'ENGAGEMENT PK', value: '4.8', trend: '0.2 growth', icon: 'star', color: 'text-indigo-500', bg: 'bg-indigo-50' },
    ];

<<<<<<< Updated upstream
    const [blogs, setBlogs] = useState([
        { id: 'BL-901', title: '10 Tips for Your First Engineering Internship', author: 'Alex Johnson', date: 'Oct 22, 2023', views: '1.2k', status: 'Published' },
        { id: 'BL-902', title: 'How to Build a Portfolio that Companies Love', author: 'Sarah K.', date: 'Oct 20, 2023', views: '850', status: 'Published' },
        { id: 'BL-903', title: 'Navigating Remote Internships in 2024', author: 'David Chen', date: 'Oct 24, 2023', views: '0', status: 'Pending Review' }
    ]);

    const handleModeration = (blogId, newStatus) => {
        setBlogs(blogs.map(b => b.id === blogId ? { ...b, status: newStatus } : b));
        showToast(`Article ${blogId} transition to ${newStatus} authorized`, 'success');
        if (selectedBlog && selectedBlog.id === blogId) {
            setSelectedBlog({ ...selectedBlog, status: newStatus });
=======
    const handleModeration = async (blogId, nextStatus) => {
        try {
            const apiStatus = nextStatus === 'Published' ? 'approved' : (nextStatus === 'Reported' ? 'rejected' : 'pending');
            await updateBlog(blogId, { status: apiStatus });
            showToast(
                nextStatus === 'Published' ? 'The blog has been approved for publishing.' : 'The blog moderation status was updated.',
                nextStatus === 'Reported' ? 'warning' : 'success',
                nextStatus === 'Published' ? 'Blog approved' : nextStatus === 'Reported' ? 'Blog rejected' : 'Blog updated'
            );
            fetchBlogsSnapshot();
            if (selectedBlog && selectedBlog.id === blogId) {
                setSelectedBlog({ ...selectedBlog, status: nextStatus });
            }
        } catch (err) {
            showToast('Failed to update article status', 'error', 'Update failed');
        }
    };

    const handleDelete = async (blogId) => {
        if (!confirm('Permanent extraction requested. Proceed?')) return;
        try {
            await deleteBlog(blogId);
            showToast('Article purged from system', 'warning', 'Blog deleted');
            fetchBlogsSnapshot();
            setSelectedBlog(null);
        } catch (err) {
            showToast('Failed to delete article', 'error', 'Delete failed');
>>>>>>> Stashed changes
        }
    };

    return (
        <div className="w-full animate-in fade-in duration-700">
            {/* LARGE COMMAND HEADER */}
            <div className="mb-10">
                <h1 className="text-6xl font-black text-slate-900 tracking-tighter mb-2 uppercase leading-[0.8] animate-in slide-in-from-left duration-700">CONTENT GOVERNANCE</h1>
                <p className="text-slate-400 font-black text-[10px] uppercase tracking-[0.3em] ml-1">Community Knowledge and Moderation Lifecycle</p>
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

            {/* Content Moderation Section */}
            <div className="bg-white rounded-[40px] border border-slate-100 shadow-sm overflow-hidden mb-10">
                <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/20">
                    <div>
                        <h4 className="text-xl font-black text-slate-900 leading-none mb-2 uppercase tracking-tighter">Transmission Registry</h4>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Review and manage synthesized community knowledge</p>
                    </div>
                    <div className="flex items-center gap-2 p-1.5 bg-white rounded-2xl border border-slate-100 shadow-inner">
                        {['Published', 'Pending Review', 'Reported'].map(tab => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === tab ? 'bg-slate-900 text-white shadow-xl' : 'text-slate-400 hover:text-slate-600'}`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="overflow-x-auto overflow-y-hidden">
                    <table className="w-full text-left">
                        <thead className="bg-[#F8FAFC] text-slate-400 text-[10px] font-black tracking-[0.2em] border-b border-slate-50 uppercase">
                            <tr>
                                <th className="px-8 py-5">ARTICLE IDENTIFIER</th>
                                <th className="px-8 py-5">AUTHOR NODE</th>
                                <th className="px-8 py-5">TIMESTAMP</th>
                                <th className="px-8 py-5">REACH</th>
                                <th className="px-8 py-5">STATUS</th>
                                <th className="px-8 py-5 text-right">SYSTEM ACTION</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {blogs.filter(b => activeTab === 'All' || b.status === activeTab).map((blog) => (
                                <tr key={blog.id} onClick={() => setSelectedBlog(blog)} className="group hover:bg-[#F1F7F6]/20 transition-all cursor-pointer">
                                    <td className="px-8 py-6">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-300 shadow-inner group-hover:bg-white group-hover:text-teal-500 transition-all">
                                                <span className="material-symbols-outlined text-[24px]">article</span>
                                            </div>
                                            <div>
                                                <p className="text-sm font-black text-slate-900 group-hover:text-teal-600 transition-colors uppercase tracking-tight line-clamp-1">{blog.title}</p>
                                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{blog.id}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <span className="text-[11px] font-black text-slate-600 uppercase tracking-tight">{blog.author}</span>
                                    </td>
                                    <td className="px-8 py-6">
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest italic">{blog.date}</span>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className="flex items-center gap-2">
                                            <span className="text-sm font-black text-slate-900 leading-none">{blog.views}</span>
                                            <span className="material-symbols-outlined text-[16px] text-slate-200">visibility</span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border transition-all ${blog.status === 'Published' ? 'bg-teal-50 text-teal-600 border-teal-100' : 'bg-orange-50 text-orange-600 border-orange-100'}`}>
                                            {blog.status}
                                        </span>
                                    </td>
                                    <td className="px-8 py-6 text-right">
                                        <button className="w-10 h-10 rounded-xl hover:bg-white text-slate-200 hover:text-teal-500 transition-all border border-transparent hover:border-slate-100 flex items-center justify-center group/btn shadow-sm">
                                            <span className="material-symbols-outlined text-[20px]">pageview</span>
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Community Feedback Stream */}
            <div className="bg-white p-10 rounded-[40px] border border-slate-100 shadow-sm relative overflow-hidden mb-12 group/feedback">
                <div className="absolute -top-32 -right-32 w-80 h-80 bg-teal-500/5 blur-[100px] rounded-full group-hover/feedback:bg-teal-500/10 transition-all duration-1000"></div>

                <div className="flex justify-between items-center mb-10 relative z-10">
                    <h4 className="text-[11px] font-black uppercase tracking-[0.3em] text-slate-400 leading-none">REALTIME FEEDBACK INGRESS</h4>
                    <span className="text-[9px] font-black uppercase tracking-widest text-teal-700 flex items-center gap-2 bg-teal-50 px-3 py-1.5 rounded-full border border-teal-100">
                        SYSTEM LIVE <div className="w-2 h-2 rounded-full bg-teal-500 animate-pulse shadow-[0_0_8px_rgba(20,184,166,0.5)]"></div>
                    </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-10 relative z-10">
                    {[
                        { text: "The engineering modules are perfectly synthesized. Found a high-traction internship within 14 biological days.", author: "Alexander Sterling", role: "Verification Node" },
                        { text: "Excellent organizational metrics. The vetting system for incoming interns is optimized for high-performance scale.", author: "Global Logix Core", role: "Operational Supervisor" }
                    ].map((feed, i) => (
                        <div key={i} className="relative pl-10 border-l-[4px] border-slate-50 py-2 group/item hover:border-teal-500 transition-all duration-700">
                            <p className="text-sm text-slate-600 font-bold leading-relaxed mb-4 group-hover/item:text-slate-900 transition-colors uppercase tracking-tight">"{feed.text}"</p>
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-px bg-slate-100 group-hover/item:w-16 transition-all duration-700 group-hover/item:bg-teal-500"></div>
                                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-teal-600 group-hover/item:text-teal-700 transition-all">{feed.author} <span className="text-slate-300 font-bold ml-2">// {feed.role}</span></p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* INSPECTION DRAWER */}
            <AnimatePresence>
                {selectedBlog && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-[100]"
                            onClick={() => setSelectedBlog(null)}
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
                                    <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter leading-none mb-1">ARTICLE INSPECTION</h2>
                                    <p className="text-[10px] font-black text-teal-600 uppercase tracking-[0.2em]">Transmission Verification</p>
                                </div>
                                <button onClick={() => setSelectedBlog(null)} className="w-12 h-12 flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-white rounded-2xl transition-all shadow-sm">
                                    <span className="material-symbols-outlined">close</span>
                                </button>
                            </div>

                            <div className="flex-1 overflow-y-auto custom-scrollbar p-10">
                                <div className="mb-12">
                                    <div className="flex items-center gap-3 mb-6">
                                        <span className="px-3 py-1 bg-slate-900 text-white text-[9px] font-black uppercase tracking-widest rounded-lg">KNOWLEDGE NODE</span>
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">SUBMITTED {selectedBlog.date}</span>
                                    </div>
                                    <h3 className="text-3xl font-black text-slate-900 mb-4 uppercase tracking-tighter leading-tight">{selectedBlog.title}</h3>
                                    <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100 mb-8">
                                        <div className="w-10 h-10 rounded-full bg-white shadow-sm border border-slate-200 flex items-center justify-center text-slate-400 font-black text-xs uppercase">{selectedBlog.author.charAt(0)}</div>
                                        <div>
                                            <p className="text-[11px] font-black text-slate-900 uppercase tracking-tight">{selectedBlog.author}</p>
                                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest underline underline-offset-4 decoration-slate-200">Verified Contributor Profile</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-12">
                                    <div>
                                        <h4 className="text-[11px] font-black text-slate-300 uppercase tracking-widest mb-6 flex items-center gap-3">
                                            MODERATION PIPELINE
                                            <div className="h-[2px] flex-1 bg-slate-50"></div>
                                        </h4>
                                        <div className="grid grid-cols-2 gap-4">
                                            <button
                                                onClick={() => handleModeration(selectedBlog.id, 'Published')}
                                                className={`p-6 rounded-3xl border-2 transition-all flex flex-col items-center gap-3 group/opt ${selectedBlog.status === 'Published' ? 'bg-teal-50 border-teal-500 text-teal-600 shadow-xl shadow-teal-500/10' : 'bg-white border-slate-100 hover:border-teal-200 text-slate-400'}`}
                                            >
                                                <span className={`material-symbols-outlined text-[24px] ${selectedBlog.status === 'Published' ? 'text-teal-600' : 'group-hover/opt:text-teal-500'}`}>verified</span>
                                                <span className="text-[10px] font-black uppercase tracking-widest">Authorize Live</span>
                                            </button>
                                            <button
                                                onClick={() => handleModeration(selectedBlog.id, 'Pending Review')}
                                                className={`p-6 rounded-3xl border-2 transition-all flex flex-col items-center gap-3 group/opt ${selectedBlog.status === 'Pending Review' ? 'bg-orange-50 border-orange-500 text-orange-600 shadow-xl shadow-orange-500/10' : 'bg-white border-slate-100 hover:border-orange-200 text-slate-400'}`}
                                            >
                                                <span className={`material-symbols-outlined text-[24px] ${selectedBlog.status === 'Pending Review' ? 'text-orange-600' : 'group-hover/opt:text-orange-500'}`}>hourglass_empty</span>
                                                <span className="text-[10px] font-black uppercase tracking-widest">Station Review</span>
                                            </button>
                                        </div>
                                    </div>

                                    <div>
                                        <h4 className="text-[11px] font-black text-slate-300 uppercase tracking-widest mb-6 flex items-center gap-3">
                                            GOVERNANCE ACTIONS
                                            <div className="h-[2px] flex-1 bg-slate-50"></div>
                                        </h4>
                                        <button
                                            onClick={() => {
                                                setBlogs(blogs.filter(b => b.id !== selectedBlog.id));
                                                setSelectedBlog(null);
                                                showToast(`Article ${selectedBlog.id} extracted from registry`, 'error');
                                            }}
                                            className="w-full p-6 bg-rose-50 hover:bg-rose-100 text-rose-500 rounded-3xl border border-rose-100 transition-all flex items-center gap-5 group/btn"
                                        >
                                            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm">
                                                <span className="material-symbols-outlined">delete_forever</span>
                                            </div>
                                            <div className="text-left">
                                                <p className="text-[11px] font-black uppercase tracking-widest leading-none mb-1">Permanent Extraction</p>
                                                <p className="text-[9px] font-bold opacity-60 uppercase">Destroy article node from live system transmission</p>
                                            </div>
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div className="p-10 bg-slate-50 border-t border-slate-100">
                                <button
                                    onClick={() => showToast('A moderation update message has been queued for the author.', 'info', 'Reply sent')}
                                    className="w-full py-5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-black rounded-3xl shadow-2xl shadow-slate-200 transition-all active:scale-95 uppercase tracking-widest"
                                >
                                    Send Transmission Update
                                </button>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Blogs;
