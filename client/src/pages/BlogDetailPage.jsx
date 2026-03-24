import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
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
        <div className="flex items-center justify-center h-screen bg-page-bg">
            <div className="text-nav-navy animate-pulse font-bold text-xl">Loading...</div>
        </div>
    );

    if (error && !blog) return (
        <div className="flex flex-col items-center justify-center h-screen bg-page-bg">
            <div className="text-text-secondary text-xl font-bold">{error}</div>
            <Link to="/blogs" className="text-brand-primary mt-4 font-bold hover:underline">← Back to Blogs</Link>
        </div>
    );

    return (
        <div className="min-h-screen bg-page-bg pt-24 pb-12 px-4">
            <div className="max-w-3xl mx-auto space-y-8">
                <Link to="/blogs" className="text-text-muted hover:text-brand-primary text-sm font-bold flex items-center gap-2 transition-all group">
                    <span className="group-hover:-translate-x-1 transition-transform">←</span> Back to Blogs
                </Link>

                <div className="bg-card-white border border-border-gray rounded-2xl p-8 shadow-sm">
                    <h1 className="text-4xl font-bold text-nav-navy mb-4 leading-tight">{blog.title}</h1>
                    <div className="flex items-center gap-4 text-text-muted text-sm mb-8 pb-6 border-b border-border-gray">
                        <span className="font-medium">by <span className="text-nav-navy font-bold">{blog.author?.name}</span></span>
                        <span className="opacity-40">•</span>
                        <span className="font-semibold">{new Date(blog.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                    </div>
                    <div className="text-text-secondary leading-[1.8] whitespace-pre-wrap text-[17px] font-medium">{blog.content}</div>

                    <div className="flex items-center justify-between mt-8 pt-6 border-t border-border-gray">
                        <button id="like-btn" onClick={handleLike}
                            className={`flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-bold transition-all ${isLiked ? 'bg-status-danger/10 text-status-danger border border-status-danger/20' : 'bg-page-bg text-text-muted hover:text-brand-primary border border-border-gray hover:border-brand-primary/50'}`}>
                            ❤ {blog.likes?.length || 0} Likes
                        </button>
                        {isAuthor && (
                            <div className="flex gap-3">
                                <Link to={`/blogs/${id}/edit`} className="px-5 py-2.5 bg-brand-primary/10 text-brand-primary border border-brand-primary/30 rounded-lg text-sm font-bold hover:bg-brand-primary/20 transition">Edit</Link>
                                <button id="delete-blog-btn" onClick={handleDelete} className="px-5 py-2.5 bg-status-danger/10 text-status-danger border border-status-danger/30 rounded-lg text-sm font-bold hover:bg-status-danger/20 transition">Delete</button>
                            </div>
                        )}
                    </div>
                </div>

                <div className="bg-card-white border border-border-gray rounded-2xl p-6 shadow-md">
                    <h2 className="text-xl font-bold text-nav-navy mb-6 flex items-center gap-2">
                        Comments <span className="px-2 py-0.5 bg-brand-primary/10 text-brand-primary text-xs rounded-full">{blog.comments?.length || 0}</span>
                    </h2>

                    {user?.role === ROLES.INTERN ? (
                        <form onSubmit={handleComment} className="flex gap-3 mb-8">
                            <input id="comment-input" value={comment} onChange={(e) => setComment(e.target.value)}
                                placeholder="Write a comment..."
                                className="flex-1 bg-white border border-border-gray text-nav-navy placeholder-text-muted rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-brand-primary transition font-medium" />
                            <button id="comment-submit" type="submit" disabled={commenting}
                                className="bg-brand-primary hover:bg-[#13A97D] disabled:opacity-50 text-white font-bold rounded-lg px-6 py-3 text-sm transition shadow-lg shadow-brand-primary/10">
                                {commenting ? '...' : 'Post'}
                            </button>
                        </form>
                    ) : (
                        <div className="mb-8 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm font-semibold text-amber-900">
                            Sign in to comment.
                            <Link to="/login" className="ml-2 font-black underline underline-offset-4">Sign in</Link>
                        </div>
                    )}

                    <div className="space-y-6">
                        {(!blog.comments || blog.comments.length === 0) && (
                            <p className="text-text-muted text-sm text-center py-6 border-b border-border-gray border-dashed font-medium">No comments yet. Be the first!</p>
                        )}
                        {blog.comments?.map((c) => (
                            <div key={c._id} className="flex gap-4">
                                <div className="w-10 h-10 rounded-full bg-brand-primary flex items-center justify-center text-white text-sm font-bold flex-shrink-0 shadow-sm">
                                    {c.userName?.charAt(0).toUpperCase()}
                                </div>
                                <div className="flex-1 bg-page-bg border border-border-gray rounded-2xl px-5 py-4">
                                    <div className="flex items-center gap-2 mb-1.5">
                                        <span className="text-nav-navy text-sm font-bold">{c.userName}</span>
                                        <span className="text-text-muted/60 text-[10px] font-bold uppercase tracking-wider">{new Date(c.createdAt).toLocaleDateString()}</span>
                                    </div>
                                    <p className="text-text-secondary text-sm font-medium leading-relaxed">{c.text}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BlogDetailPage;
