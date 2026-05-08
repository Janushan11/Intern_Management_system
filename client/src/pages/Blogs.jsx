import React, { useState } from 'react';
import API, { getBlogs, updateBlog, deleteBlog } from '../services/api';
import { useEngagement } from '../components/common/GlobalEngagement';
import { motion } from 'framer-motion';

const Blogs = () => {
    const { showToast } = useEngagement();
    const [activeTab, setActiveTab] = useState('Published');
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
            showToast('Could not load posts', 'error', 'Load failed');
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
                nextStatus === 'Published' ? 'The blog has been approved.' : 'The blog status was updated.',
                nextStatus === 'Reported' ? 'warning' : 'success',
                nextStatus === 'Published' ? 'Blog approved' : nextStatus === 'Reported' ? 'Blog rejected' : 'Blog updated'
            );
            fetchBlogsSnapshot();
        } catch (err) {
            showToast('Could not update blog status', 'error', 'Update failed');
        }
    };

    const handleDelete = async (blogId) => {
        if (!confirm('Delete this blog post?')) return;
        try {
            console.log('[AdminBlogs] delete attempt via helper', {
                blogId,
                url: `/api/blogs/${blogId}`,
            });
            await deleteBlog(blogId);
            setBlogs((prevBlogs) => prevBlogs.filter((blog) => resolveBlogId(blog) !== blogId));
            showToast('Blog post deleted', 'warning', 'Blog deleted');
            fetchBlogsSnapshot();
        } catch (err) {
            try {
                console.warn('[AdminBlogs] helper delete failed, retrying with axios', {
                    blogId,
                    helperError: err?.response?.data || err?.message,
                    url: `/api/blogs/${blogId}`,
                });
                await API.delete(`/blogs/${blogId}`);
                setBlogs((prevBlogs) => prevBlogs.filter((blog) => resolveBlogId(blog) !== blogId));
                showToast('Blog post deleted', 'warning', 'Blog deleted');
                fetchBlogsSnapshot();
            } catch (fallbackError) {
                const message =
                    fallbackError.response?.data?.message ||
                    err.response?.data?.message ||
                    'Could not delete blog post';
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
                <h1 className="text-6xl font-black text-slate-900 tracking-tighter mb-2 uppercase leading-[0.8] animate-in slide-in-from-left duration-700">BLOGS</h1>
                <p className="text-slate-400 font-black text-[10px] uppercase tracking-[0.3em] ml-1">Review and manage blog posts</p>
            </div>

            <div className="bg-white rounded-[40px] border border-slate-100 shadow-sm overflow-hidden mb-10">
                <div className="p-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/20">
                    <div>
                        <h4 className="text-xl font-black text-slate-900 leading-none mb-2 uppercase tracking-tighter">Blog List</h4>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Review and manage community posts</p>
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
                                <th className="px-8 py-5">POST</th>
                                <th className="px-8 py-5">AUTHOR</th>
                                <th className="px-8 py-5">DATE</th>
                                <th className="px-8 py-5">REACH</th>
                                <th className="px-8 py-5">STATUS</th>
                                <th className="px-8 py-5 text-right">ACTIONS</th>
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
                                            {blog.status === 'Pending Review' && (
                                                <>
                                                    <button
                                                        data-testid="admin-blog-approve"
                                                        onClick={(event) => {
                                                            event.stopPropagation();
                                                            handleModeration(resolveBlogId(blog), 'Published');
                                                        }}
                                                        className="inline-flex h-12 min-w-[120px] items-center justify-center gap-2 rounded-2xl border border-teal-200 bg-white px-4 text-[10px] font-black uppercase tracking-[0.16em] text-teal-600 shadow-sm transition-all hover:-translate-y-0.5 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700 hover:shadow-lg"
                                                    >
                                                        <span className="material-symbols-outlined text-[18px]">verified</span>
                                                        Approve
                                                    </button>
                                                    <button
                                                        data-testid="admin-blog-reject"
                                                        onClick={(event) => {
                                                            event.stopPropagation();
                                                            handleModeration(resolveBlogId(blog), 'Reported');
                                                        }}
                                                        className="inline-flex h-12 min-w-[120px] items-center justify-center gap-2 rounded-2xl border border-rose-200 bg-white px-4 text-[10px] font-black uppercase tracking-[0.16em] text-rose-600 shadow-sm transition-all hover:-translate-y-0.5 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 hover:shadow-lg"
                                                    >
                                                        <span className="material-symbols-outlined text-[18px]">cancel</span>
                                                        Reject
                                                    </button>
                                                </>
                                            )}
                                            {blog.status === 'Reported' && (
                                                <button
                                                    data-testid="admin-blog-approve"
                                                    onClick={(event) => {
                                                        event.stopPropagation();
                                                        handleModeration(resolveBlogId(blog), 'Published');
                                                    }}
                                                    className="inline-flex h-12 min-w-[120px] items-center justify-center gap-2 rounded-2xl border border-teal-200 bg-white px-4 text-[10px] font-black uppercase tracking-[0.16em] text-teal-600 shadow-sm transition-all hover:-translate-y-0.5 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700 hover:shadow-lg"
                                                >
                                                    <span className="material-symbols-outlined text-[18px]">verified</span>
                                                    Approve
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
        </div>
    );
};

export default Blogs;
