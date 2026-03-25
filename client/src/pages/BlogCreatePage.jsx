import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createBlog, getBlog, updateBlog } from '../services/api';
import { notifyError, notifyInfo, notifySuccess } from '../utils/toast';
import {
    Layout,
    Type,
    FileText,
    Send,
    ArrowLeft,
    Loader2,
    Sparkles,
    CheckCircle2,
    AlertCircle,
    Save
} from 'lucide-react';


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
        <div className="min-h-screen bg-[#F8FAFC] pt-32 pb-24 px-6 sm:px-10">
            <div className="max-w-4xl mx-auto space-y-12">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
                    <div className="space-y-4">
                        <button
                            onClick={() => navigate('/blogs')}
                            className="group flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 hover:text-teal-600 transition-colors"
                        >
                            <ArrowLeft className="w-3 h-3 transition-transform group-hover:-translate-x-1" />
                            Return to Feed
                        </button>
                        <h1 className="text-4xl sm:text-6xl font-black tracking-tighter text-slate-900 font-manrope leading-[0.9]">
                            {isEdit ? 'Refine' : 'Compose'} <span className="text-teal-600">{isEdit ? 'Entry' : 'Story'}</span>
                        </h1>
                        <p className="text-sm font-medium text-slate-500 max-w-sm">
                            {isEdit ? 'Updating your shared insights within the Skill Nest ecosystem.' : 'Share your professional growth and internship journey with the community.'}
                        </p>
                    </div>

                    <div className="hidden lg:block">
                        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center gap-4">
                            <div className="h-10 w-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
                                <Sparkles className="w-5 h-5" />
                            </div>
                            <div>
                                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Word Count</p>
                                <p className="text-sm font-black text-slate-900 font-manrope">{form.content.trim().split(/\s+/).filter(Boolean).length} Units</p>
                            </div>
                        </div>
                    </div>
                </div>

                {error && (
                    <div className="flex items-center gap-4 p-6 bg-rose-50 border border-rose-100 rounded-[2rem] text-rose-600 animate-in fade-in slide-in-from-top-4">
                        <AlertCircle className="w-5 h-5 shrink-0" />
                        <p className="text-xs font-black uppercase tracking-wider">{error}</p>
                    </div>
                )}

                <div className="grid gap-10 lg:grid-cols-[1fr_320px]">
                    <form onSubmit={handleSubmit} className="space-y-8">
                        <div className="bg-white border border-slate-200 rounded-[3rem] p-8 sm:p-12 shadow-[0_32px_120px_rgba(15,23,42,0.04)] space-y-10 relative overflow-hidden group">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-teal-50 transition-colors" />

                            <div className="relative z-10 space-y-10">
                                {/* Title Input */}
                                <div className="space-y-4">
                                    <label className="flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 ml-2">
                                        <Type className="w-3 h-3" />
                                        Discourse Title
                                    </label>
                                    <input
                                        type="text"
                                        value={form.title}
                                        onChange={(e) => setForm({ ...form, title: e.target.value })}
                                        required
                                        placeholder="Identity your entry..."
                                        className="w-full bg-slate-50 border border-slate-100 text-slate-900 placeholder:text-slate-300 rounded-[1.5rem] px-8 py-6 text-xl font-black font-manrope outline-none focus:border-teal-400 focus:bg-white focus:ring-4 focus:ring-teal-500/5 transition-all shadow-inner"
                                    />
                                </div>

                                {/* Content Input */}
                                <div className="space-y-4">
                                    <label className="flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 ml-2">
                                        <FileText className="w-3 h-3" />
                                        Discourse Payload
                                    </label>
                                    <textarea
                                        value={form.content}
                                        onChange={(e) => setForm({ ...form, content: e.target.value })}
                                        required
                                        rows={15}
                                        placeholder="Synchronizing insights..."
                                        className="w-full bg-slate-50 border border-slate-100 text-slate-700 placeholder:text-slate-300 rounded-[2.5rem] px-8 py-8 text-sm font-medium leading-loose outline-none focus:border-teal-400 focus:bg-white focus:ring-4 focus:ring-teal-500/5 transition-all shadow-inner resize-none"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex flex-col sm:flex-row gap-4">
                            <button
                                type="submit"
                                disabled={loading}
                                className="flex-1 group inline-flex items-center justify-center gap-3 rounded-[1.5rem] bg-[#0F172A] px-10 py-5 text-[11px] font-black uppercase tracking-widest text-white transition-all hover:bg-teal-500 hover:text-slate-900 disabled:opacity-50 active:scale-95 shadow-xl shadow-slate-200"
                            >
                                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : (isEdit ? <Save className="w-4 h-4" /> : <Send className="w-4 h-4 group-hover:translate-x-1 transition-transform" />)}
                                {loading ? 'Transmitting...' : (isEdit ? 'Commit Changes' : 'Execute Submission')}
                            </button>
                            <button
                                type="button"
                                onClick={() => navigate('/blogs')}
                                className="rounded-[1.5rem] border border-slate-200 bg-white px-10 py-5 text-[11px] font-black uppercase tracking-widest text-slate-400 transition-all hover:bg-slate-50 hover:text-slate-900 active:scale-95"
                            >
                                Abort
                            </button>
                        </div>
                    </form>

                    <aside className="space-y-6">
                        {!isEdit && (
                            <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white space-y-6 shadow-2xl relative overflow-hidden group">
                                <div className="absolute top-0 right-0 w-24 h-24 bg-teal-500/10 rounded-full blur-2xl -mr-12 -mt-12 group-hover:bg-teal-500/20 transition-all" />
                                <div className="relative z-10 space-y-6">
                                    <div className="h-12 w-12 rounded-2xl bg-teal-500 flex items-center justify-center text-slate-900 shadow-lg shadow-teal-500/20">
                                        <CheckCircle2 className="w-6 h-6" />
                                    </div>
                                    <div className="space-y-2">
                                        <h3 className="text-sm font-black uppercase tracking-widest text-teal-400 font-manrope">Approval Logic</h3>
                                        <p className="text-[11px] font-medium leading-relaxed text-slate-400">
                                            New entries are queued for administrative review to ensure content quality and maintain ecosystem standards.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="bg-white border border-slate-200 rounded-[2.5rem] p-8 space-y-8 shadow-sm">
                            <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 font-manrope">Post Guidelines</h3>
                            <ul className="space-y-4">
                                {[
                                    'Professional tone and insights.',
                                    'Accurate internship data.',
                                    'Clear and engaging title.',
                                    'Respectful and inclusive content.'
                                ].map((rule, i) => (
                                    <li key={i} className="flex gap-4 items-start group">
                                        <div className="mt-1.5 h-1.5 w-1.5 rounded-full bg-teal-500 group-hover:scale-150 transition-transform" />
                                        <p className="text-[11px] font-bold text-slate-600 group-hover:text-slate-900 transition-colors uppercase tracking-wider">{rule}</p>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </aside>
                </div>
            </div>
        </div>
    );
};


export default BlogCreatePage;
