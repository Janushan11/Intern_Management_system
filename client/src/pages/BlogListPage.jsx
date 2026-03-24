import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getBlogs, getMyBlogs, likeBlog, deleteBlog } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { notifyError, notifySuccess, notifyWarning } from '../utils/toast';
import { ROLES, getDashboardRoute } from '../utils/authRoles';

const BlogListPage = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [blogs, setBlogs] = useState([]);
    const [myBlogs, setMyBlogs] = useState([]);
    const [tab, setTab] = useState('all');
    const [loading, setLoading] = useState(true);
    const [msg, setMsg] = useState('');

    useEffect(() => {
        fetchBlogs();
    }, [user?.role]);

    const fetchBlogs = async () => {
        setLoading(true);
        try {
            const requests = [getBlogs()];
            if (user?.role === ROLES.INTERN) {
                requests.push(getMyBlogs());
            }

            const [allRes, mineRes] = await Promise.all(requests);
            setBlogs(allRes.data);
            setMyBlogs(mineRes?.data || []);
        } catch {
            setBlogs([]);
            setMyBlogs([]);
        } finally {
            setLoading(false);
        }
    };

    const handleLike = async (id) => {
        if (!user) {
            const message = 'Sign in to like blog posts.';
            setMsg(message);
            notifyWarning(message, 'Login required');
            setTimeout(() => setMsg(''), 3000);
            return;
        }

        if (user.role !== ROLES.INTERN) {
            const message = 'Only intern accounts can react to blog posts.';
            setMsg(message);
            notifyWarning(message, 'Intern access only');
            setTimeout(() => setMsg(''), 3000);
            return;
        }

        try {
            await likeBlog(id);
            fetchBlogs();
        } catch {
            const message = 'Unable to save your reaction right now.';
            setMsg(message);
            notifyWarning(message, 'Action unavailable');
            setTimeout(() => setMsg(''), 3000);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this blog?')) return;
        try {
            await deleteBlog(id);
            fetchBlogs();
            notifySuccess('Your blog post has been deleted.', 'Blog deleted');
        } catch {
            const message = 'Failed to delete blog';
            setMsg(message);
            notifyError(message, 'Delete failed');
            setTimeout(() => setMsg(''), 3000);
        }
    };

    const handleCreatePostClick = (event) => {
        if (!user) {
            event.preventDefault();
            notifyWarning('Please sign in with an intern account to write a blog post.', 'Login required');
            navigate('/login', { state: { from: '/blogs/new' } });
            return;
        }

        if (user.role !== ROLES.INTERN) {
            event.preventDefault();
            notifyWarning('Only intern accounts can create blog posts.', 'Intern access only');
            navigate(getDashboardRoute(user.role), { replace: true });
        }
    };

    const displayedBlogs = tab === 'mine' ? myBlogs : blogs;

    const statusColor = (status) => {
        if (status === 'approved') return 'bg-status-success/10 text-status-success border-status-success/20 font-bold';
        if (status === 'rejected') return 'bg-status-danger/10 text-status-danger border-status-danger/20 font-bold';
        return 'bg-status-warning/10 text-status-warning border-status-warning/20 font-bold';
    };

    return (
        <div className="min-h-screen bg-page-bg pt-24 pb-12 px-4">
            <div className="max-w-5xl mx-auto">
                <div className="flex items-center justify-between mb-8 gap-4">
                    <div>
                        <h1 className="text-3xl font-bold text-nav-navy">Intern Blog</h1>
                        <p className="text-text-secondary mt-1 font-medium">Stories and insights from our internship community</p>
                    </div>
                    {user?.role === ROLES.INTERN ? (
                        <Link to="/blogs/new" id="create-blog-btn" onClick={handleCreatePostClick}
                            className="inline-flex items-center gap-2 rounded-lg bg-[#14B8A6] px-6 py-3 text-sm font-bold text-white transition shadow-lg shadow-[#14B8A6]/20 hover:bg-[#0F172A]">
                            <span>+</span> Write a Post
                        </Link>
                    ) : (
                        <div className="text-right">
                            <p className="text-sm font-semibold text-text-secondary">Sign in to write a blog post.</p>
                            <Link to="/login" className="text-sm font-bold text-brand-primary hover:underline">Sign In</Link>
                        </div>
                    )}
                </div>

                {msg && <div className="mb-4 px-4 py-3 bg-status-danger/10 border border-status-danger/20 text-status-danger font-semibold rounded-lg text-sm">{msg}</div>}

                <div className="flex gap-2 mb-6 bg-card-white rounded-xl p-1.5 w-fit border border-border-gray shadow-sm">
                    <button onClick={() => setTab('all')}
                        className={`px-5 py-2.5 rounded-lg text-sm font-bold transition-all ${tab === 'all' ? 'bg-[#14B8A6] text-white shadow-sm' : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'}`}>
                        All Approved Posts
                    </button>
                    {user?.role === ROLES.INTERN && (
                        <button onClick={() => setTab('mine')}
                            className={`px-5 py-2.5 rounded-lg text-sm font-bold transition-all ${tab === 'mine' ? 'bg-[#14B8A6] text-white shadow-sm' : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'}`}>
                            My Posts
                        </button>
                    )}
                </div>

                {loading ? (
                    <div className="text-center text-text-muted py-20 animate-pulse font-bold text-lg">Loading blogs...</div>
                ) : displayedBlogs.length === 0 ? (
                    <div className="text-center text-text-muted/60 py-20 bg-card-white border border-border-gray rounded-2xl border-dashed">
                        <div className="text-5xl mb-4 grayscale">📝</div>
                        <p className="text-lg font-bold text-nav-navy">No posts yet</p>
                        {user?.role === ROLES.INTERN ? (
                            <Link to="/blogs/new" onClick={handleCreatePostClick} className="text-brand-primary hover:underline text-sm mt-3 inline-block font-bold">Write the first one</Link>
                        ) : (
                            <Link to="/login" className="text-brand-primary hover:underline text-sm mt-3 inline-block font-bold">Sign in to write a blog post</Link>
                        )}
                    </div>
                ) : (
                    <div className="grid md:grid-cols-2 gap-6">
                        {displayedBlogs.map((blog) => (
                            <div key={blog._id} className="bg-card-white border border-border-gray rounded-2xl p-6 flex flex-col gap-4 hover:border-brand-primary/30 hover:shadow-lg transition-all duration-300 group">
                                <div className="flex items-start justify-between gap-3">
                                    <h2 className="text-xl font-bold text-nav-navy leading-tight line-clamp-2 group-hover:text-brand-primary transition">
                                        {blog.title}
                                    </h2>
                                    {tab === 'mine' && (
                                        <span className={`flex-shrink-0 px-3 py-1 text-[10px] rounded-full border uppercase tracking-wider ${statusColor(blog.status)}`}>
                                            {blog.status}
                                        </span>
                                    )}
                                </div>
                                <p className="text-text-secondary text-sm line-clamp-3 font-medium leading-relaxed">{blog.content}</p>
                                <div className="flex items-center justify-between mt-auto pt-4 border-t border-border-gray">
                                    <div className="flex items-center gap-3">
                                        <span className="text-text-muted text-xs font-bold">by {blog.author?.name}</span>
                                        <span className="text-text-muted/60 text-[11px] font-medium">{new Date(blog.createdAt).toLocaleDateString()}</span>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <button onClick={() => handleLike(blog._id)}
                                            className="flex items-center gap-1.5 text-text-muted hover:text-status-danger transition text-sm font-bold">
                                            ❤ <span className="text-xs">{blog.likes?.length || 0}</span>
                                        </button>
                                        <span className="text-text-muted text-sm font-bold flex items-center gap-1">💬 <span className="text-xs">{blog.comments?.length || 0}</span></span>
                                        <Link to={`/blogs/${blog._id}`} className="text-brand-primary hover:underline text-sm transition font-bold">Read →</Link>
                                        {tab === 'mine' && (
                                            <div className="flex items-center gap-3 ml-2 pl-2 border-l border-border-gray">
                                                <Link to={`/blogs/${blog._id}/edit`} className="text-text-secondary hover:text-brand-primary text-sm transition font-bold">Edit</Link>
                                                <button onClick={() => handleDelete(blog._id)} className="text-status-danger/70 hover:text-status-danger text-sm transition font-bold">Delete</button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default BlogListPage;
