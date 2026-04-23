import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Heart, MessageCircle, Edit, Trash2, ArrowLeft, Clock, User, Share2, CornerDownRight, Loader2, Send } from 'lucide-react';
import { getBlog, likeBlog, commentBlog, deleteBlog } from '../services/api';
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
        <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-slate-50 via-white to-teal-50/30">
            <Loader2 className="w-10 h-10 text-teal-500 animate-spin mb-4" />
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Retrieving Record...</p>
        </div>
    );
    
    if (error && !blog) return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-slate-50 via-white to-teal-50/30 p-6 text-center">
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
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-teal-50/20 pt-32 pb-24 px-4 sm:px-8">
            <div className="max-w-3xl mx-auto space-y-8">

                {/* Top nav bar */}
                <div className="flex items-center justify-between">
                    <Link to="/blogs" className="group inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-teal-600 transition-colors">
                        <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
                        Back to Blogs
                    </Link>
                    <div className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-widest text-slate-400 bg-white border border-slate-200 px-4 py-2 rounded-full shadow-sm">
                        <span className="w-1.5 h-1.5 rounded-full bg-teal-500 animate-pulse" />
                        Live
                    </div>
                </div>

                {/* Main article */}
                <article className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden">
                    {/* Teal accent top bar */}
                    <div className="h-1 w-full bg-gradient-to-r from-teal-500 to-cyan-400" />

                    <div className="p-8 sm:p-10 space-y-8">
                        {/* Title */}
                        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 leading-tight tracking-tight">
                            {blog.title}
                        </h1>

                        {/* Author + date row */}
                        <div className="flex flex-wrap items-center gap-6 pb-6 border-b border-slate-100">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-2xl bg-[#0F172A] flex items-center justify-center text-sm font-black text-white">
                                    {blog.author?.name ? blog.author.name.charAt(0).toUpperCase() : <User className="w-4 h-4" />}
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-slate-800">{blog.author?.name || 'Intern'}</p>
                                    <p className="text-xs text-teal-600 font-semibold">Author</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2 text-slate-400">
                                <Clock className="w-4 h-4" />
                                <span className="text-sm font-medium">
                                    {new Date(blog.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                                </span>
                            </div>
                        </div>

                        {/* Content */}
                        <div className="text-slate-600 text-base leading-8 whitespace-pre-wrap font-normal selection:bg-teal-100 selection:text-teal-900">
                            {blog.content}
                        </div>

                        {/* Footer actions */}
                        <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-slate-100">
                            <button id="like-btn" onClick={handleLike} disabled={liking}
                                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                                    isLiked
                                        ? 'bg-rose-50 text-rose-600 border border-rose-200'
                                        : 'bg-slate-50 text-slate-500 border border-slate-200 hover:border-teal-300 hover:text-slate-800'
                                }`}>
                                <Heart className={`w-4 h-4 ${isLiked ? 'fill-rose-500 text-rose-500' : ''}`} />
                                {liking ? 'Saving...' : `${blog.likes?.length || 0} Likes`}
                            </button>

                            {isAuthor && (
                                <div className="flex gap-2">
                                    <Link to={`/blogs/${id}/edit`}
                                        className="inline-flex items-center gap-2 rounded-xl bg-white border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:border-teal-400 hover:text-teal-700 transition-all">
                                        <Edit className="w-4 h-4" /> Edit
                                    </Link>
                                    <button id="delete-blog-btn" onClick={handleDelete}
                                        className="inline-flex items-center gap-2 rounded-xl bg-rose-50 border border-rose-200 px-5 py-2.5 text-sm font-semibold text-rose-600 hover:bg-rose-500 hover:text-white hover:border-rose-500 transition-all">
                                        <Trash2 className="w-4 h-4" /> Delete
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </article>

                {/* Comments section */}
                <div className="bg-white border border-slate-200 rounded-3xl shadow-sm overflow-hidden">
                    <div className="h-1 w-full bg-gradient-to-r from-slate-200 to-teal-100" />
                    <div className="p-8 sm:p-10">
                        <div className="flex items-center justify-between mb-8">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-widest text-teal-600 mb-1">Discussion</p>
                                <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
                                    Comments
                                    <span className="text-xs font-bold bg-slate-100 text-slate-500 px-2.5 py-1 rounded-full border border-slate-200">
                                        {blog.comments?.length || 0}
                                    </span>
                                </h2>
                            </div>
                            <MessageCircle className="w-6 h-6 text-slate-200" />
                        </div>

                        {user?.role === ROLES.INTERN ? (
                            <form onSubmit={handleComment} className="flex gap-3 mb-8">
                                <input id="comment-input" value={comment} onChange={(e) => setComment(e.target.value)}
                                    placeholder="Write a comment..."
                                    className="grow bg-slate-50 border border-slate-200 text-slate-700 placeholder:text-slate-400 rounded-xl px-5 py-3 text-sm font-medium focus:outline-none focus:border-teal-400 focus:bg-white focus:ring-2 focus:ring-teal-500/10 transition-all" />
                                <button id="comment-submit" type="submit" disabled={commenting || !comment.trim()}
                                    className="bg-[#0F172A] hover:bg-teal-500 disabled:opacity-30 text-white hover:text-slate-900 font-semibold rounded-xl px-6 py-3 text-sm transition-all flex items-center gap-2 active:scale-95">
                                    {commenting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                                    Post
                                </button>
                            </form>
                        ) : (
                            <div className="mb-8 rounded-2xl border border-slate-100 bg-slate-50 p-5 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <Share2 className="w-5 h-5 text-slate-300" />
                                    <p className="text-sm font-medium text-slate-500">Sign in as an intern to comment</p>
                                </div>
                                <Link to="/login" className="px-4 py-2 bg-white border border-slate-200 text-xs font-semibold text-slate-700 rounded-lg hover:border-teal-400 hover:text-teal-700 transition-all">
                                    Sign In
                                </Link>
                            </div>
                        )}

                        <div className="space-y-4">
                            {(!blog.comments || blog.comments.length === 0) ? (
                                <div className="text-center py-12 rounded-2xl border border-dashed border-slate-200 bg-slate-50">
                                    <CornerDownRight className="w-6 h-6 text-slate-300 mx-auto mb-3" />
                                    <p className="text-sm font-medium text-slate-400">No comments yet. Be the first!</p>
                                </div>
                            ) : (
                                blog.comments.map((c) => (
                                    <div key={c._id} className="flex gap-4 group/comment">
                                        <div className="w-9 h-9 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-sm font-black text-slate-700 shrink-0 group-hover/comment:border-teal-300 transition-all">
                                            {c.userName?.charAt(0).toUpperCase()}
                                        </div>
                                        <div className="flex-1 bg-slate-50 border border-slate-100 rounded-2xl px-5 py-4 group-hover/comment:border-teal-200 group-hover/comment:bg-white transition-all">
                                            <div className="flex items-center justify-between mb-2">
                                                <span className="text-sm font-bold text-slate-800">{c.userName}</span>
                                                <span className="text-xs text-slate-400">{new Date(c.createdAt).toLocaleDateString()}</span>
                                            </div>
                                            <p className="text-sm text-slate-600 leading-relaxed">{c.text}</p>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default BlogDetailPage;
