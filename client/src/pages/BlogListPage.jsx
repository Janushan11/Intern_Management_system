import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, MessageCircle, Edit, Trash2, Plus, ArrowRight, Clock, User, FileText, Search, Loader2 } from 'lucide-react';
import { getBlogs, getMyBlogs, likeBlog, deleteBlog, resolveAssetUrl } from '../services/api';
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
        if (status === 'approved') return 'bg-teal-50 text-teal-700 border-teal-200 shadow-sm shadow-teal-100/50 font-black';
        if (status === 'rejected') return 'bg-rose-50 text-rose-700 border-rose-200 shadow-sm shadow-rose-100/50 font-black';
        return 'bg-amber-50 text-amber-700 border-amber-200 shadow-sm shadow-amber-100/50 font-black';
    };

    return (
        <div className="min-h-screen bg-[#F8FAFC] px-6 pb-20 pt-32 sm:px-10 xl:px-14 2xl:px-20">
            <div className="mx-auto w-full max-w-[min(100%,1680px)]">
                {/* Header Section */}
                <div className="relative mb-14 grid gap-8 xl:grid-cols-[minmax(0,1.4fr)_360px] xl:items-end 2xl:grid-cols-[minmax(0,1.55fr)_380px]">
                    <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-teal-400/5 blur-3xl pointer-events-none" />

                    <div className="relative z-10 rounded-[2.75rem] border border-slate-200 bg-white/70 p-8 shadow-sm backdrop-blur-sm sm:p-10 2xl:p-12">
                        <p className="mb-3 ml-0.5 text-[10px] font-black uppercase tracking-[0.35em] text-teal-600 opacity-80">Community Insights</p>
                        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_240px] lg:items-end 2xl:grid-cols-[minmax(0,1.3fr)_280px]">
                            <div>
                                <h1 className="text-4xl font-black leading-none tracking-tight text-slate-900 font-manrope sm:text-5xl 2xl:text-6xl">
                                    Intern <span className="text-teal-500">Blog</span>
                                </h1>
                                <p className="mt-4 max-w-2xl border-l-2 border-teal-500/20 pl-4 text-sm font-medium italic leading-7 text-slate-500 2xl:max-w-3xl">
                                    Discover stories, technical deep-dives, and shared experiences from our growing internship ecosystem.
                                </p>
                            </div>

                            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                                <div className="rounded-[1.75rem] border border-slate-200 bg-slate-50/80 px-5 py-4">
                                    <p className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-400">Archive Scope</p>
                                    <p className="mt-2 text-sm font-black uppercase tracking-[0.1em] text-slate-900">
                                        {tab === 'mine' ? 'My Posts' : 'All Blog Posts'}
                                    </p>
                                </div>
                                <div className="rounded-[1.75rem] border border-teal-100 bg-teal-50/70 px-5 py-4">
                                    <p className="text-[10px] font-black uppercase tracking-[0.18em] text-teal-600">Visible Records</p>
                                    <p className="mt-2 text-sm font-black uppercase tracking-[0.1em] text-slate-900">
                                        {displayedBlogs.length} {displayedBlogs.length === 1 ? 'Article' : 'Articles'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-col items-start gap-5 xl:items-stretch">
                        {user?.role === ROLES.INTERN ? (
                            <div className="rounded-[2.5rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
                                <p className="mb-3 text-[10px] font-black uppercase tracking-widest text-slate-400">Publishing Access</p>
                                <Link
                                    to="/blogs/new"
                                    id="create-blog-btn"
                                    onClick={handleCreatePostClick}
                                    className="group relative inline-flex w-full items-center justify-center gap-3 rounded-2xl bg-[#0F172A] px-7 py-4 text-[11px] font-black uppercase tracking-[0.2em] text-white transition-all hover:-translate-y-0.5 hover:bg-teal-500 hover:text-slate-900 hover:shadow-teal-200/50 active:translate-y-0"
                                >
                                    <Plus className="h-4 w-4 transition-transform group-hover:rotate-90" />
                                    <span>Write a Post</span>
                                </Link>
                            </div>
                        ) : (
                            <div className="rounded-[2.5rem] border border-slate-200 bg-white/60 p-6 text-left shadow-sm backdrop-blur-sm sm:p-7 xl:text-right">
                                <p className="mb-2 text-[10px] font-black uppercase tracking-widest text-slate-400">Join the conversation</p>
                                <Link to="/login" className="inline-flex items-center gap-2 text-sm font-black uppercase tracking-tight text-teal-600 transition-colors hover:text-teal-700">
                                    Sign in as Intern <ArrowRight className="h-4 w-4" />
                                </Link>
                            </div>
                        )}
                    </div>
                </div>

                {msg && (
                    <div className="mb-8 flex items-center gap-3 px-6 py-4 bg-rose-50 border border-rose-200 text-rose-700 font-bold rounded-[1.5rem] text-xs shadow-sm shadow-rose-100 animate-in fade-in slide-in-from-top-4 duration-500">
                        <span className="material-symbols-outlined text-[18px]">error</span>
                        {msg}
                    </div>
                )}

                {/* Tabs / Filter Row */}
                <div className="mb-12 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                    <div className="overflow-x-auto pb-2 scrollbar-none">
                        <div className="inline-flex rounded-[2rem] border border-slate-200 bg-white p-1.5 shadow-sm">
                        <button onClick={() => setTab('all')}
                            className={`px-8 py-3 rounded-[1.5rem] text-[10px] font-black uppercase tracking-[0.15em] transition-all duration-300 ${tab === 'all' 
                                ? 'bg-slate-900 text-white shadow-lg shadow-slate-200' 
                                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}>
                            All Blog Posts
                        </button>
                        {user?.role === ROLES.INTERN && (
                            <button onClick={() => setTab('mine')}
                                className={`px-8 py-3 rounded-[1.5rem] text-[10px] font-black uppercase tracking-[0.15em] transition-all duration-300 ${tab === 'mine' 
                                    ? 'bg-slate-900 text-white shadow-lg shadow-slate-200' 
                                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}>
                                My Posts
                            </button>
                        )}
                    </div>
                    </div>

                    <div className="hidden xl:flex items-center gap-3 rounded-2xl border border-slate-200/50 bg-slate-100/50 px-5 py-2.5">
                        <FileText className="h-3.5 w-3.5 text-slate-400" />
                        <span className="text-[10px] font-black uppercase tracking-widest leading-none text-slate-500">
                            {displayedBlogs.length} {displayedBlogs.length === 1 ? 'Article' : 'Articles'} Found
                        </span>
                    </div>
                </div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-32 rounded-[3rem] border-2 border-dashed border-slate-200 bg-white/50">
                        <Loader2 className="w-10 h-10 text-teal-500 animate-spin mb-4" />
                        <p className="text-xs font-black uppercase tracking-[0.3em] text-slate-400">Aggregating Content...</p>
                    </div>
                ) : displayedBlogs.length === 0 ? (
                    <div className="group relative overflow-hidden rounded-[3rem] border border-slate-200 bg-white px-8 py-24 shadow-sm sm:px-12">
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(20,184,166,0.08),_transparent_30%),linear-gradient(180deg,#f8fafc_0%,#ffffff_72%)]" />
                        <div className="relative z-10 flex flex-col items-center">
                            <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-[2rem] border border-slate-100 bg-slate-50 group-hover:scale-110 transition-transform duration-500">
                                <FileText className="w-8 h-8 text-slate-300" />
                            </div>
                            <h3 className="text-2xl font-black text-slate-900 tracking-tight mb-3 font-manrope">Empty Knowledge Hub</h3>
                            <p className="mx-auto max-w-xl text-sm font-medium leading-relaxed text-slate-500">
                                {tab === 'mine' 
                                    ? "You haven't contributed any insights yet. Your perspective is valuable to the community." 
                                    : "Our archives are currently quiet. Be the first to spark a professional discussion."}
                            </p>
                            {user?.role === ROLES.INTERN && (
                                <Link to="/blogs/new" onClick={handleCreatePostClick} 
                                    className="mt-8 inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-teal-600 hover:text-teal-700 group/link">
                                    Start Writing <ArrowRight className="w-4 h-4 transition-transform group-hover/link:translate-x-1" />
                                </Link>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-3 2xl:gap-10">
                        {displayedBlogs.map((blog) => (
                            <article key={blog._id} className="bg-white border border-slate-200 rounded-[2.5rem] p-8 flex flex-col gap-6 shadow-[0_16px_40px_rgba(15,23,42,0.06)] transition-all duration-500 hover:-translate-y-2 hover:border-teal-200 hover:shadow-[0_30px_60px_rgba(15,23,42,0.12)] group relative overflow-hidden">
                                {/* Status Badge for Personal List */}
                                {tab === 'mine' && (
                                    <div className="absolute top-8 right-8 z-10">
                                        <span className={`px-4 py-1.5 text-[9px] rounded-full border tracking-[0.15em] uppercase shadow-sm ${statusColor(blog.status)}`}>
                                            {blog.status}
                                        </span>
                                    </div>
                                )}

                                <div className="space-y-4">
                                    <div className="flex items-center gap-3 text-[10px] font-black uppercase tracking-widest text-teal-600">
                                        <div className="h-px w-6 bg-teal-500/30" />
                                        <span>Archived Record</span>
                                    </div>
                                    <h2 className="text-2xl font-black text-slate-900 leading-[1.3] tracking-tight group-hover:text-teal-600 transition-colors font-manrope">
                                        {blog.title}
                                    </h2>
                                    <p className="text-slate-500 text-sm line-clamp-3 font-medium leading-7 opacity-80 group-hover:opacity-100 transition-opacity">
                                        {blog.content}
                                    </p>
                                </div>

                                <div className="mt-auto pt-8 border-t border-slate-100 space-y-6">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-2xl bg-[#0F172A] flex items-center justify-center text-[11px] font-black text-white shadow-lg overflow-hidden border-2 border-white">
                                                {blog.author?.profilePicture ? (
                                                    <img src={resolveAssetUrl(blog.author.profilePicture)} alt="Profile" className="h-full w-full object-cover" />
                                                ) : (
                                                    blog.author?.name ? blog.author.name.charAt(0).toUpperCase() : <User className="w-4 h-4" />
                                                )}
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="text-[11px] font-black text-slate-900 uppercase tracking-tight">{blog.author?.name || 'Anonymous User'}</span>
                                                <div className="flex items-center gap-2 mt-0.5">
                                                    <Clock className="w-3 h-3 text-slate-400" />
                                                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{new Date(blog.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-4">
                                            <button onClick={() => handleLike(blog._id)}
                                                className="group/like flex items-center gap-2 text-slate-400 hover:text-rose-500 transition-all text-xs font-black uppercase tracking-widest p-2 rounded-xl hover:bg-rose-50">
                                                <Heart className={`w-4 h-4 ${blog.likes?.length > 0 ? 'fill-rose-500 text-rose-500' : 'transition-transform group-hover/like:scale-125'}`} />
                                                <span className="text-[10px]">{blog.likes?.length || 0}</span>
                                            </button>
                                            <div className="flex items-center gap-2 text-slate-400 text-xs font-black uppercase tracking-widest p-2 rounded-xl">
                                                <MessageCircle className="w-4 h-4 text-slate-300" />
                                                <span className="text-[10px]">{blog.comments?.length || 0}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between gap-4 pt-2">
                                        <Link to={`/blogs/${blog._id}`} 
                                            className="grow flex items-center justify-center gap-2 rounded-2xl bg-slate-50 px-5 py-3.5 text-[10px] font-black uppercase tracking-widest text-[#0F172A] transition-all hover:bg-teal-500 hover:text-slate-900 border border-slate-100 hover:border-teal-300 group/read">
                                            Access Data <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover/read:translate-x-1" />
                                        </Link>

                                        {tab === 'mine' && (
                                            <div className="flex items-center gap-2">
                                                <Link to={`/blogs/${blog._id}/edit`} 
                                                    className="p-3.5 rounded-2xl bg-slate-50 text-slate-400 hover:text-teal-600 hover:bg-teal-50 border border-slate-100 hover:border-teal-200 transition-all active:scale-95"
                                                    title="Modify Record">
                                                    <Edit className="w-4 h-4" />
                                                </Link>
                                                <button onClick={() => handleDelete(blog._id)} 
                                                    className="p-3.5 rounded-2xl bg-slate-50 text-slate-400 hover:text-rose-600 hover:bg-rose-50 border border-slate-100 hover:border-rose-200 transition-all active:scale-95"
                                                    title="Delete Node">
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default BlogListPage;
