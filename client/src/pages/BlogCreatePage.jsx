import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createBlog, getBlog, updateBlog } from '../services/api';
import { notifyError, notifyInfo, notifySuccess } from '../utils/toast';

const BlogCreatePage = () => {
    const { id } = useParams(); // if present = edit mode
    const isEdit = Boolean(id);
    const navigate = useNavigate();
    const [form, setForm] = useState({ title: '', content: '' });
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(isEdit);
    const [error, setError] = useState('');

    useEffect(() => {
        if (isEdit) {
            getBlog(id)
                .then(({ data }) => setForm({ title: data.title, content: data.content }))
                .catch(() => {
                    setError('Could not load blog post');
                    notifyError('Could not load blog post.', 'Load failed');
                })
                .finally(() => setFetching(false));
        }
    }, [id, isEdit]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            if (isEdit) {
                await updateBlog(id, form);
                notifySuccess('Your blog post has been updated.', 'Blog updated');
            } else {
                await createBlog(form);
                notifyInfo('Your blog post has been submitted for review.', 'Blog submitted');
            }
            navigate('/blogs?tab=mine');
        } catch (err) {
            const message = err.response?.data?.message || 'Failed to save blog post';
            setError(message);
            notifyError(message, 'Save failed');
        } finally {
            setLoading(false);
        }
    };

    if (fetching) return (
        <div className="flex items-center justify-center h-screen bg-page-bg">
            <div className="text-nav-navy animate-pulse font-bold text-xl">Loading...</div>
        </div>
    );

    return (
        <div className="min-h-screen bg-page-bg pt-24 pb-12 px-4">
            <div className="max-w-3xl mx-auto">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-nav-navy tracking-tight">{isEdit ? 'Edit Blog Post' : 'Write a New Post'}</h1>
                    <p className="text-text-secondary mt-1 font-medium">{isEdit ? 'Update your story and share your experience' : 'Share your internship journey with the community'}</p>
                </div>

                {error && <div className="mb-6 px-4 py-3 bg-status-danger/10 border border-status-danger/20 text-status-danger font-bold rounded-lg text-sm">{error}</div>}

                <form onSubmit={handleSubmit} className="bg-card-white border border-border-gray rounded-3xl p-8 space-y-8 shadow-sm">
                    <div>
                        <label className="block text-nav-navy text-sm font-bold mb-2.5">Blog Title *</label>
                        <input id="blog-title" type="text" value={form.title}
                            onChange={(e) => setForm({ ...form, title: e.target.value })}
                            required placeholder="An engaging title for your post..."
                            className="w-full bg-white border border-border-gray text-nav-navy placeholder-text-muted rounded-xl px-5 py-4 text-sm focus:outline-none focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/5 transition-all font-medium" />
                    </div>
                    <div>
                        <label className="block text-nav-navy text-sm font-bold mb-2.5">Content *</label>
                        <textarea id="blog-content" value={form.content}
                            onChange={(e) => setForm({ ...form, content: e.target.value })}
                            required rows={12} placeholder="Write your story, insights, experiences..."
                            className="w-full bg-white border border-border-gray text-nav-navy placeholder-text-muted rounded-xl px-5 py-4 text-sm focus:outline-none focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/5 transition-all resize-none font-medium leading-relaxed" />
                    </div>

                    {!isEdit && (
                        <div className="bg-status-warning/10 border border-status-warning/20 rounded-xl px-5 py-4 text-status-warning text-sm font-bold flex items-center gap-3">
                            <span className="text-xl">📋</span>
                            <span>Your post will be submitted for review before being published publicly.</span>
                        </div>
                    )}

                    <div className="flex gap-4 pt-4">
                        <button id="blog-submit" type="submit" disabled={loading}
                            className="flex-1 bg-brand-primary hover:bg-[#13A97D] disabled:opacity-50 text-white font-bold rounded-xl py-4 transition-all shadow-lg shadow-brand-primary/20 text-sm tracking-wide">
                            {loading ? 'Saving...' : isEdit ? 'Update Post' : 'Submit for Review'}
                        </button>
                        <button type="button" onClick={() => navigate('/blogs')}
                            className="bg-page-bg hover:bg-border-gray/30 border border-border-gray text-text-muted font-bold rounded-xl px-8 py-4 text-sm transition-all hover:text-nav-navy">
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default BlogCreatePage;
