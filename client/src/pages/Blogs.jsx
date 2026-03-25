import React, { useState } from 'react';
import API, { getBlogs, updateBlog, deleteBlog } from '../services/api';
import { useEngagement } from '../components/common/GlobalEngagement';
import { motion, AnimatePresence } from 'framer-motion';

const Blogs = () => {
    const { showToast } = useEngagement();
    const [activeTab, setActiveTab] = useState('Published');
    const [selectedBlog, setSelectedBlog] = useState(null);
    const [loading, setLoading] = useState(true);
    const [blogs, setBlogs] = useState([]);

    const resolveBlogId = (blog) => blog?.raw?._id || blog?._id || blog?.id || '';

    const fetchBlogsSnapshot = async () => {
        try {
            const { data } = await getBlogs({ scope: 'all' });
            // Map status to Janushan's UI labels
            const mapped = data.map(b => ({
                id: b._id,
                _id: b._id,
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
            console.log('[AdminBlogs] delete attempt via helper', {
                blogId,
                url: `/api/blogs/${blogId}`,
            });
            await deleteBlog(blogId);
            setBlogs((prevBlogs) => prevBlogs.filter((blog) => resolveBlogId(blog) !== blogId));
            showToast('Article purged from system', 'warning', 'Blog deleted');
            fetchBlogsSnapshot();
            setSelectedBlog(null);
        } catch (err) {
            try {
                console.warn('[AdminBlogs] helper delete failed, retrying with axios', {
                    blogId,
                    helperError: err?.response?.data || err?.message,
                    url: `/api/blogs/${blogId}`,
                });
                await API.delete(`/blogs/${blogId}`);
                setBlogs((prevBlogs) => prevBlogs.filter((blog) => resolveBlogId(blog) !== blogId));
                showToast('Article purged from system', 'warning', 'Blog deleted');
                fetchBlogsSnapshot();
                setSelectedBlog(null);
            } catch (fallbackError) {
                const message =
                    fallbackError.response?.data?.message ||
                    err.response?.data?.message ||
                    'Failed to delete article';
                console.error('[AdminBlogs] delete failed', {
                    blogId,
                    helperError: err?.response?.data || err?.message,
                    fallbackError: fallbackError?.response?.data || fallbackError?.message,
                });
                showToast(message, 'error', 'Delete failed');
            }
        }
    };

    return (
        <div className="w-full animate-in fade-in duration-700">
            <div className="mb-10">
                <h1 className="text-6xl font-black text-slate-900 tracking-tighter mb-2 uppercase leading-[0.8] animate-in slide-in-from-left duration-700">CONTENT GOVERNANCE</h1>
                <p className="text-slate-400 font-black text-[10px] uppercase tracking-[0.3em] ml-1">Community Knowledge and Moderation Lifecycle</p>
            </div>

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
                                <tr key={resolveBlogId(blog)} className="group hover:bg-[#F1F7F6]/20 transition-all">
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
                                        <div className="flex justify-end gap-3">
                                            {blog.status !== 'Published' && (
                                                <button
                                                    onClick={(event) => {
                                                        event.stopPropagation();
                                                        setSelectedBlog(blog);
                                                    }}
                                                    className="inline-flex h-12 min-w-[120px] items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 text-[10px] font-black uppercase tracking-[0.16em] text-slate-700 shadow-sm transition-all hover:-translate-y-0.5 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700 hover:shadow-lg"
                                                >
                                                    <span className="material-symbols-outlined text-[18px]">pageview</span>
                                                    Inspect
                                                </button>
                                            )}
                                            {blog.status === 'Published' && (
                                                <button
                                                    onClick={(event) => {
                                                        event.stopPropagation();
                                                        handleDelete(resolveBlogId(blog));
                                                    }}
                                                    className="inline-flex h-12 min-w-[120px] items-center justify-center gap-2 rounded-2xl border border-rose-200 bg-white px-4 text-[10px] font-black uppercase tracking-[0.16em] text-rose-600 shadow-sm transition-all hover:-translate-y-0.5 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 hover:shadow-lg"
                                                >
                                                    <span className="material-symbols-outlined text-[18px]">delete</span>
                                                    Delete
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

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
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <button
                                                onClick={() => handleModeration(resolveBlogId(selectedBlog), 'Published')}
                                                className={`min-h-[124px] rounded-3xl border-2 px-6 py-7 transition-all flex flex-col items-center justify-center gap-3 group/opt font-black shadow-sm ${selectedBlog.status === 'Published' ? 'bg-teal-500 border-teal-500 text-white shadow-xl shadow-teal-500/25' : 'bg-white border-slate-200 text-slate-700 hover:-translate-y-0.5 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700 hover:shadow-xl'}`}
                                            >
                                                <span className={`material-symbols-outlined text-[28px] ${selectedBlog.status === 'Published' ? 'text-white' : 'group-hover/opt:text-teal-600'}`}>verified</span>
                                                <span className="text-[11px] font-black uppercase tracking-[0.18em]">Approve Post</span>
                                            </button>
                                            <button
                                                onClick={() => handleModeration(resolveBlogId(selectedBlog), 'Reported')}
                                                className={`min-h-[124px] rounded-3xl border-2 px-6 py-7 transition-all flex flex-col items-center justify-center gap-3 group/opt font-black shadow-sm ${selectedBlog.status === 'Reported' ? 'bg-rose-500 border-rose-500 text-white shadow-xl shadow-rose-500/25' : 'bg-white border-slate-200 text-slate-700 hover:-translate-y-0.5 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 hover:shadow-xl'}`}
                                            >
                                                <span className={`material-symbols-outlined text-[28px] ${selectedBlog.status === 'Reported' ? 'text-white' : 'group-hover/opt:text-rose-600'}`}>cancel</span>
                                                <span className="text-[11px] font-black uppercase tracking-[0.18em]">Reject Post</span>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
};

export default Blogs;
