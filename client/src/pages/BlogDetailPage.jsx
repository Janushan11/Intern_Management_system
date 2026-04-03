import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Heart, MessageCircle, Edit, Trash2, ArrowLeft, Clock, User, Share2, CornerDownRight, Loader2, Send } from 'lucide-react';
import { getBlog, likeBlog, commentBlog, deleteBlog, resolveAssetUrl } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { notifyError, notifySuccess, notifyWarning } from '../utils/toast';
import { ROLES } from '../utils/authRoles';

const BlogDetailPage = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const [blog, setBlog] = useState(null);
    const [loading, setLoading] = useState(true);
    const [comment, setComment] = useState('');
    const [commenting, setCommenting] = useState(false);
    const [liking, setLiking] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => { fetchBlog(); }, [id]);

    const fetchBlog = async () => {
        try {
            const { data } = await getBlog(id);
            setBlog(data);
        } catch {
            setError('Blog not found');
            notifyError('The requested blog post could not be found.', 'Not found');
        } finally {
            setLoading(false);
        }
    };

    const handleLike = async () => {
        if (!user) {
            notifyWarning('Sign in to like blog posts.', 'Login required');
            return;
        }

        if (user.role !== ROLES.INTERN) {
            notifyWarning('Only intern accounts can react to blog posts.', 'Intern access only');
            return;
        }

        if (liking) return;
        setLiking(true);
        try {
            await likeBlog(id);
            fetchBlog();
            notifySuccess('Your reaction has been saved.', 'Blog liked');
        } catch {
            setError('Unable to save like');
            notifyWarning('Please try again to like blog posts.', 'Action unavailable');
        }
        finally { setLiking(false); }
    };

    const handleComment = async (e) => {
        e.preventDefault();
        if (!comment.trim()) return;
        setCommenting(true);
        try {
            const { data } = await commentBlog(id, comment.trim());
            setBlog(data);
            setComment('');
            notifySuccess('Your comment was posted successfully.', 'Comment added');
        } catch {
            setError('Unable to add comment');
            notifyWarning('Please try again to comment on blog posts.', 'Action unavailable');
        }
        finally { setCommenting(false); }
    };

    const handleDelete = async () => {
        if (!confirm('Delete this blog post?')) return;
        try {
            await deleteBlog(id);
            notifySuccess('The blog post has been deleted.', 'Blog deleted');
            navigate('/blogs');
        } catch {
            setError('Failed to delete');
            notifyError('Failed to delete this blog post.', 'Delete failed');
        }
    };

    const isAuthor = user && blog && blog.author?._id === user._id;
    const isLiked = user && blog && blog.likes?.includes(user._id);

    if (loading) return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-[#F8FAFC]">
            <Loader2 className="w-10 h-10 text-teal-500 animate-spin mb-4" />
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Retrieving Record...</p>
        </div>
    );
    
    if (error && !blog) return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-[#F8FAFC] p-6 text-center">
            <div className="w-20 h-20 rounded-[2rem] bg-rose-50 flex items-center justify-center mb-6 border border-rose-100">
                <Trash2 className="w-8 h-8 text-rose-300" />
            </div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight mb-3 font-manrope">Access Denied</h2>
            <p className="text-sm font-medium text-slate-500 max-w-xs mx-auto mb-8 leading-relaxed">
                The requested node or blog post could not be located in our current cluster. It may have been relocated or terminated.
            </p>
            <Link to="/blogs" className="inline-flex items-center gap-2 rounded-2xl bg-[#0F172A] px-6 py-3.5 text-[10px] font-black uppercase tracking-widest text-white transition-all hover:bg-teal-500 hover:text-slate-900 shadow-xl shadow-slate-200">
                <ArrowLeft className="w-4 h-4" /> Back to Knowledge Hub
            </Link>
        </div>
    );

    return (
        <div className="min-h-screen bg-[#F8FAFC] pt-32 pb-20 px-6 sm:px-10">
            <div className="max-w-4xl mx-auto space-y-10">
                {/* Navigation Header */}
                <div className="flex items-center justify-between">
                    <Link to="/blogs" className="group inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 hover:text-teal-600 transition-colors">
                        <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
                        Back to Knowledge Hub
                    </Link>
                    <div className="flex items-center gap-4 text-[9px] font-black uppercase tracking-widest text-slate-400 bg-white px-4 py-2 rounded-full border border-slate-100 shadow-sm">
                        <span className="w-1.5 h-1.5 rounded-full bg-teal-500 animate-pulse" />
                        Live Blog Context
                    </div>
                </div>

                {/* Main Article Card */}
                <article className="bg-white border border-slate-200 rounded-[3rem] p-8 sm:p-12 shadow-[0_24px_80px_rgba(15,23,42,0.06)] relative overflow-hidden group">
                    {/* Decorative Gradient Overlay */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-teal-50/50 rounded-full blur-[80px] -mr-32 -mt-32 pointer-events-none" />
                    
                    <div className="relative z-10 space-y-10">
                        {/* Meta Info Header */}
                        <div className="space-y-6">
                            <h1 className="text-4xl sm:text-5xl font-black text-slate-900 leading-[1.1] tracking-tight font-manrope">
                                {blog.title}
                            </h1>
                            <div className="flex flex-wrap items-center gap-6 pt-4 border-t border-slate-50">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 rounded-2xl bg-[#0F172A] flex items-center justify-center text-xs font-black text-white shadow-xl border-2 border-white overflow-hidden">
                                        {blog.author?.profilePicture ? (
                                            <img src={resolveAssetUrl(blog.author.profilePicture)} alt="Profile" className="h-full w-full object-cover" />
                                        ) : (
                                            blog.author?.name ? blog.author.name.charAt(0).toUpperCase() : <User className="w-4 h-4" />
                                        )}
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-[11px] font-black text-slate-900 uppercase tracking-tight">{blog.author?.name || 'Intern Community Member'}</span>
                                        <span className="text-[9px] font-bold text-teal-600 uppercase tracking-widest mt-0.5">Author Node</span>
                                    </div>
                                </div>
                                <div className="h-10 w-px bg-slate-100 hidden sm:block" />
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center">
                                        <Clock className="w-4 h-4 text-slate-400" />
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-[11px] font-black text-slate-900 uppercase tracking-tight">
                                            {new Date(blog.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                                        </span>
                                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Time Sequence</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Content Area */}
                        <div className="text-slate-600 leading-[1.9] whitespace-pre-wrap text-[17px] font-medium selection:bg-teal-100 selection:text-teal-900 bg-slate-50/30 rounded-[2rem] p-6 sm:p-2 border border-slate-50/50">
                            {blog.content}
                        </div>

                        {/* Interaction Footer */}
                        <div className="flex flex-wrap items-center justify-between gap-6 pt-10 border-t border-slate-100">
                            <button id="like-btn" onClick={handleLike} disabled={liking}
                                className={`group/like flex items-center gap-3 px-8 py-4 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-300 shadow-sm hover:shadow-md ${isLiked 
                                    ? 'bg-rose-50 text-rose-600 border border-rose-100' 
                                    : 'bg-slate-50 text-slate-500 hover:text-[#0F172A] border border-slate-100 hover:border-teal-200'}`}>
                                <Heart className={`w-4 h-4 transition-transform ${isLiked ? 'fill-rose-500 text-rose-500 scale-110' : 'group-hover/like:scale-125'}`} />
                                {liking ? 'Processing' : `${blog.likes?.length || 0} Endorsements`}
                            </button>
                            
                            {isAuthor && (
                                <div className="flex gap-3">
                                    <Link to={`/blogs/${id}/edit`} 
                                        className="inline-flex items-center gap-2 rounded-2xl bg-white border border-slate-200 px-6 py-4 text-[10px] font-black uppercase tracking-widest text-[#0F172A] transition-all hover:bg-teal-500 hover:text-slate-900 hover:border-teal-300">
                                        <Edit className="w-4 h-4" /> Edit Record
                                    </Link>
                                    <button id="delete-blog-btn" onClick={handleDelete}
                                        className="inline-flex items-center gap-2 rounded-2xl bg-rose-50/50 border border-rose-100 px-6 py-4 text-[10px] font-black uppercase tracking-widest text-rose-500 transition-all hover:bg-rose-500 hover:text-white hover:border-rose-400">
                                        <Trash2 className="w-4 h-4" /> Delete Node
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </article>

                {/* Comments Infrastructure Section */}
                <div className="bg-white border border-slate-200 rounded-[3rem] p-8 sm:p-12 shadow-[0_16px_40px_rgba(15,23,42,0.04)] relative">
                    <div className="flex items-center justify-between mb-10">
                        <div className="flex flex-col">
                            <p className="text-[10px] font-black uppercase tracking-[0.35em] text-teal-600 mb-1 opacity-80">Public Feedback</p>
                            <h2 className="text-3xl font-black text-slate-900 tracking-tight font-manrope flex items-center gap-3">
                                Discourse <span className="bg-slate-100 text-slate-500 text-xs px-3 py-1 rounded-full border border-slate-200">{blog.comments?.length || 0}</span>
                            </h2>
                        </div>
                        <MessageCircle className="w-8 h-8 text-slate-100" />
                    </div>

                    {user?.role === ROLES.INTERN ? (
                        <form onSubmit={handleComment} className="flex gap-4 mb-12 relative group">
                            <div className="grow relative">
                                <span className="absolute left-5 top-1/2 -translate-y-1/2 material-symbols-outlined text-[18px] text-slate-300 group-focus-within:text-teal-500 transition-colors">edit_note</span>
                                <input id="comment-input" value={comment} onChange={(e) => setComment(e.target.value)}
                                    placeholder="Add to the professional discussion..."
                                    className="w-full bg-slate-50 border border-slate-100 text-slate-700 placeholder:text-slate-400 rounded-2xl pl-14 pr-6 py-4 text-xs font-bold focus:outline-none focus:ring-4 focus:ring-teal-500/5 focus:bg-white focus:border-teal-300 transition-all" />
                            </div>
                            <button id="comment-submit" type="submit" disabled={commenting || !comment.trim()}
                                className="bg-[#0F172A] hover:bg-teal-500 disabled:opacity-30 disabled:hover:bg-[#0F172A] text-white hover:text-slate-900 font-black rounded-2xl px-8 py-4 text-[10px] uppercase tracking-widest transition-all shadow-lg shadow-slate-200 active:scale-95 flex items-center gap-2">
                                {commenting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                                Transmit
                            </button>
                        </form>
                    ) : (
                        <div className="mb-12 rounded-[2rem] border border-slate-100 bg-slate-50/50 p-6 flex items-center justify-between group">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-slate-300">
                                    <Share2 className="w-5 h-5" />
                                </div>
                                <div className="flex flex-col">
                                    <p className="text-[11px] font-black uppercase tracking-widest text-slate-700">Participate in Discourse</p>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight mt-1 opacity-70">Requires Authenticated Intern Node</p>
                                </div>
                            </div>
                            <Link to="/login" className="px-6 py-3 bg-white border border-slate-200 text-[10px] font-black uppercase tracking-widest text-[#0F172A] rounded-xl hover:bg-teal-500 hover:text-slate-900 hover:border-teal-300 transition-all shadow-sm">
                                Authenticate
                            </Link>
                        </div>
                    )}

                    <div className="space-y-8 relative">
                        {(!blog.comments || blog.comments.length === 0) ? (
                            <div className="text-center py-16 bg-slate-50/50 rounded-[2rem] border border-dashed border-slate-100">
                                <CornerDownRight className="w-8 h-8 text-slate-200 mx-auto mb-4" />
                                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Zero response nodes found</p>
                            </div>
                        ) : (
                            blog.comments.map((c) => (
                                <div key={c._id} className="flex gap-5 group/comment">
                                    <div className="flex flex-col items-center gap-2">
                                        <div className="w-12 h-12 rounded-[18px] bg-[#F8FAFC] border-2 border-white shadow-md flex items-center justify-center text-[13px] font-black text-slate-900 group-hover/comment:border-teal-300 transition-all overflow-hidden">
                                            {c.userId?.profilePicture ? (
                                                <img src={resolveAssetUrl(c.userId.profilePicture)} alt="Profile" className="h-full w-full object-cover" />
                                            ) : (
                                                c.userName?.charAt(0).toUpperCase()
                                            )}
                                        </div>
                                        <div className="w-0.5 grow bg-slate-50 group-last:hidden" />
                                    </div>
                                    <div className="flex-1 bg-[#F8FAFC] border border-slate-100 rounded-[2rem] px-8 py-6 group-hover/comment:bg-white group-hover/comment:shadow-md transition-all">
                                        <div className="flex items-center justify-between mb-3">
                                            <div className="flex flex-col">
                                                <span className="text-[11px] font-black text-slate-900 uppercase tracking-tight leading-none mb-1">{c.userName}</span>
                                                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest opacity-60">Verified Intern</span>
                                            </div>
                                            <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                                <div className="w-1 h-1 rounded-full bg-slate-300" />
                                                {new Date(c.createdAt).toLocaleDateString()}
                                            </div>
                                        </div>
                                        <p className="text-slate-600 text-sm font-medium leading-[1.75] selection:bg-teal-100">{c.text}</p>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BlogDetailPage;
