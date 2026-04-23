import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Star, MessageSquare, Sparkles, UserRound, Quote, Loader2, Send, ArrowRight, CheckCircle2, Heart } from 'lucide-react';
import { submitFeedback, getFeedback } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { notifyError, notifySuccess, notifyWarning } from '../utils/toast';
import { ROLES } from '../utils/authRoles';

const StarRating = ({ value, onChange }) => (
    <div className="flex gap-3">
        {[1, 2, 3, 4, 5].map((star) => (
            <button
                key={star}
                type="button"
                onClick={() => onChange(star)}
                aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
                className="group transition-all hover:scale-125"
            >
                <div className={`p-2 rounded-xl transition-all ${star <= value ? 'bg-amber-50 shadow-sm' : 'hover:bg-slate-50'}`}>
                    <Star
                        className={`h-8 w-8 transition-all ${
                            star <= value
                                ? 'fill-[#F4B400] text-[#F4B400] drop-shadow-[0_0_8px_rgba(244,180,0,0.3)]'
                                : 'fill-transparent text-slate-200 group-hover:text-amber-200'
                        }`}
                    />
                </div>
            </button>
        ))}
    </div>
);

const FeedbackPage = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [form, setForm] = useState({ rating: 0, content: '', workEnvironment: '', learningJourney: '' });
    const [loading, setLoading] = useState(false);
    const [feedbackEntries, setFeedbackEntries] = useState([]);
    const [loadingFeedback, setLoadingFeedback] = useState(true);

    useEffect(() => {
        fetchFeedback();
    }, []);

    const fetchFeedback = async () => {
        try {
            const { data } = await getFeedback();
            setFeedbackEntries(Array.isArray(data) ? data : []);
        } catch {
            setFeedbackEntries([]);
        } finally {
            setLoadingFeedback(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!user) {
            notifyWarning('Please log in with an intern account to send feedback.', 'Login needed');
            navigate('/login', { state: { from: '/feedback' } });
            return;
        }
        if (user.role !== ROLES.INTERN) {
            notifyWarning('Only intern accounts can send feedback.', 'Interns only');
            return;
        }
        if (form.rating === 0) {
            notifyWarning('Please choose a rating before you send feedback.', 'Rating needed');
            return;
        }
        setLoading(true);
        try {
            await submitFeedback(form);
            notifySuccess('Your feedback was sent successfully.', 'Feedback sent');
            setForm({ rating: 0, content: '', workEnvironment: '', learningJourney: '' });
            fetchFeedback();
        } catch (err) {
            notifyError(err.response?.data?.message || 'Could not send feedback', 'Feedback problem');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#F8FAFC] px-6 pb-24 pt-32 sm:px-10 xl:px-14 2xl:px-20">
            <div className="mx-auto w-full max-w-[min(100%,1720px)] space-y-16">
                {/* Hero Header */}
                <div className="grid gap-8 xl:grid-cols-[minmax(0,1.35fr)_360px] xl:items-end 2xl:grid-cols-[minmax(0,1.45fr)_380px]">
                    <div className="rounded-[2.75rem] border border-slate-200 bg-white/70 p-8 shadow-sm backdrop-blur-sm sm:p-10 2xl:p-12">
                        <div className="flex items-center gap-3">
                            <div className="h-2 w-10 bg-teal-500 rounded-full" />
                            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-teal-600">Community Feedback</p>
                        </div>
                        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_260px] lg:items-end 2xl:grid-cols-[minmax(0,1.3fr)_300px]">
                            <div>
                                <h1 className="text-5xl font-black leading-[0.9] tracking-tighter text-slate-900 font-manrope sm:text-7xl">
                                    Platform <span className="text-teal-600">Feedback</span>
                                </h1>
                                <p className="mt-5 max-w-3xl text-sm font-medium leading-relaxed text-slate-500 2xl:max-w-4xl">
                                    Read feedback from interns and share your own experience with Skill Nest.
                                </p>
                            </div>

                            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                                <div className="rounded-[1.75rem] border border-slate-200 bg-slate-50/80 px-5 py-4">
                                    <p className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-400">Public Feedback</p>
                                    <p className="mt-2 text-sm font-black uppercase tracking-[0.1em] text-slate-900">
                                        {feedbackEntries.length} {feedbackEntries.length === 1 ? 'Post' : 'Posts'}
                                    </p>
                                </div>
                                <div className="rounded-[1.75rem] border border-teal-100 bg-teal-50/70 px-5 py-4">
                                    <p className="text-[10px] font-black uppercase tracking-[0.18em] text-teal-600">Who Can Send</p>
                                    <p className="mt-2 text-sm font-black uppercase tracking-[0.1em] text-slate-900">
                                        {user?.role === ROLES.INTERN ? 'Interns Can Send' : 'Login Needed'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {!user && (
                        <div className="relative overflow-hidden rounded-[2.5rem] border border-amber-100 bg-amber-50 p-8 shadow-sm group">
                            <div className="absolute top-0 right-0 p-8 text-amber-100/50 pointer-events-none group-hover:rotate-12 transition-transform">
                                <Sparkles size={60} />
                            </div>
                            <div className="relative z-10">
                                <h3 className="text-xs font-black uppercase tracking-widest text-amber-900 mb-2">Login Needed</h3>
                                <p className="text-[11px] font-bold text-amber-900/70 leading-relaxed max-w-[200px]">
                                    Please log in before sending feedback.
                                </p>
                                <Link to="/login" className="inline-flex items-center gap-2 mt-4 text-[10px] font-black uppercase tracking-widest text-amber-900 underline underline-offset-4 hover:text-slate-900 transition-colors">
                                    Log In <ArrowRight className="w-3 h-3" />
                                </Link>
                            </div>
                        </div>
                    )}
                </div>

                <div className="grid gap-12 xl:grid-cols-[minmax(0,1.45fr)_360px] 2xl:grid-cols-[minmax(0,1.55fr)_380px] 2xl:gap-14">
                    {/* Left Column: Form or Promo */}
                    <div className="space-y-12">
                        {user?.role === ROLES.INTERN ? (
                            <form onSubmit={handleSubmit} className="relative overflow-hidden rounded-[3rem] border border-slate-200 bg-white p-8 shadow-[0_32px_120px_rgba(15,23,42,0.06)] group space-y-12 sm:p-12 2xl:p-14">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-teal-50 transition-colors" />
                                
                                <div className="relative z-10 space-y-12">
                                    <div>
                                        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-teal-600 mb-4">New Feedback</p>
                                        <h2 className="text-3xl font-black tracking-tight text-slate-900 font-manrope uppercase">Share Your Feedback</h2>
                                    </div>

                                    <div className="space-y-6">
                                        <div className="space-y-4">
                                            <label className="text-[9px] font-black uppercase tracking-[0.25em] text-slate-400 ml-4">Overall Rating</label>
                                            <StarRating value={form.rating} onChange={(v) => setForm({ ...form, rating: v })} />
                                        </div>

                                        <div className="space-y-4">
                                            <label className="text-[9px] font-black uppercase tracking-[0.25em] text-slate-400 ml-4">Overall Experience</label>
                                            <textarea
                                                value={form.content}
                                                onChange={(e) => setForm({ ...form, content: e.target.value })}
                                                required
                                                rows={4}
                                                placeholder="Share your overall experience..."
                                                className="w-full bg-slate-50 border border-slate-100 text-slate-900 placeholder:text-slate-300 rounded-[2rem] px-8 py-6 text-xs font-medium outline-none focus:border-teal-400 focus:bg-white focus:ring-4 focus:ring-teal-500/5 transition-all shadow-inner leading-relaxed resize-none"
                                            />
                                        </div>

                                        <div className="grid gap-6 md:grid-cols-2">
                                            <div className="space-y-4">
                                                <label className="text-[9px] font-black uppercase tracking-[0.25em] text-slate-400 ml-4">Work Environment</label>
                                                <textarea
                                                    value={form.workEnvironment}
                                                    onChange={(e) => setForm({ ...form, workEnvironment: e.target.value })}
                                                    rows={3}
                                                    placeholder="How was the work environment?"
                                                    className="w-full bg-slate-50 border border-slate-100 text-slate-900 placeholder:text-slate-300 rounded-[1.5rem] px-6 py-5 text-[11px] font-medium outline-none focus:border-teal-400 focus:bg-white transition-all shadow-inner resize-none"
                                                />
                                            </div>
                                            <div className="space-y-4">
                                                <label className="text-[9px] font-black uppercase tracking-[0.25em] text-slate-400 ml-4">What You Learned</label>
                                                <textarea
                                                    value={form.learningJourney}
                                                    onChange={(e) => setForm({ ...form, learningJourney: e.target.value })}
                                                    rows={3}
                                                    placeholder="What did you learn?"
                                                    className="w-full bg-slate-50 border border-slate-100 text-slate-900 placeholder:text-slate-300 rounded-[1.5rem] px-6 py-5 text-[11px] font-medium outline-none focus:border-teal-400 focus:bg-white transition-all shadow-inner resize-none"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="group inline-flex w-full items-center justify-center gap-3 rounded-[1.5rem] bg-[#0F172A] px-10 py-5 text-[11px] font-black uppercase tracking-widest text-white transition-all hover:bg-teal-500 hover:text-slate-900 disabled:opacity-50 active:scale-95 shadow-xl shadow-slate-200"
                                    >
                                        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4 group-hover:translate-x-1 transition-transform" />}
                                        {loading ? 'Sending...' : 'Send Feedback'}
                                    </button>
                                </div>
                            </form>
                        ) : (
                            <div className="relative overflow-hidden rounded-[3rem] border border-slate-800 bg-slate-900 p-12 text-white shadow-2xl group 2xl:p-14">
                                <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(20,184,166,0.1),transparent_40%)]" />
                                <div className="relative z-10 space-y-8">
                                    <div className="h-16 w-16 items-center justify-center rounded-[1.5rem] bg-teal-500 text-slate-900 flex shadow-lg shadow-teal-500/20">
                                        <MessageSquare className="w-8 h-8" />
                                    </div>
                                    <div className="space-y-4">
                                        <h2 className="text-4xl font-black tracking-tighter leading-none font-manrope uppercase">Share your <br/><span className="text-teal-400">internship story.</span></h2>
                                        <p className="text-sm font-medium leading-7 text-slate-400 max-w-md">
                                            Help other students by sharing your real internship experience.
                                        </p>
                                    </div>
                                    {!user && (
                                        <Link to="/login" className="group inline-flex items-center gap-4 rounded-2xl bg-white px-8 py-4 text-[11px] font-black uppercase tracking-widest text-slate-900 transition-all hover:bg-teal-400 active:scale-95">
                                            Log In to Continue <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                        </Link>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Public Feedback Grid */}
                        {!loadingFeedback && (
                            <div className="space-y-10 pt-8">
                                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                    <h2 className="text-2xl font-black tracking-tight text-slate-900 font-manrope uppercase flex items-center gap-4">
                                        Public Feedback
                                        <span className="inline-flex items-center justify-center h-7 w-12 bg-teal-50 text-teal-600 rounded-full text-[10px] font-black tracking-widest">
                                            {feedbackEntries.length}
                                        </span>
                                    </h2>

                                    <div className="hidden xl:flex items-center gap-3 rounded-2xl border border-slate-200/50 bg-white/70 px-5 py-3 shadow-sm">
                                        <Quote className="h-4 w-4 text-slate-300" />
                                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                                            Real community posts
                                        </span>
                                    </div>
                                </div>

                                {feedbackEntries.length === 0 ? (
                                    <div className="relative overflow-hidden rounded-[2.75rem] border border-slate-200 bg-white px-8 py-20 text-center shadow-sm">
                                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(20,184,166,0.08),_transparent_30%),linear-gradient(180deg,#f8fafc_0%,#ffffff_72%)]" />
                                        <div className="relative z-10 flex flex-col items-center">
                                            <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-[2rem] border border-slate-100 bg-slate-50">
                                                <MessageSquare className="h-8 w-8 text-slate-300" />
                                            </div>
                                            <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-300">No feedback yet.</p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="grid gap-6 md:grid-cols-2 2xl:grid-cols-3">
                                        {feedbackEntries.map((fb) => (
                                            <article 
                                                key={fb._id} 
                                                className="group bg-white border border-slate-200 rounded-[2.5rem] p-8 shadow-sm hover:border-teal-200 hover:shadow-xl transition-all duration-500 relative overflow-hidden"
                                            >
                                                <div className="absolute top-0 right-0 p-8 text-slate-50 pointer-events-none transition-transform group-hover:scale-110">
                                                    <Quote size={40} />
                                                </div>
                                                
                                                <div className="relative z-10 space-y-6">
                                                    <div className="flex items-center justify-between">
                                                        <div className="flex items-center gap-4">
                                                            {fb.userAvatar ? (
                                                                <img
                                                                    src={fb.userAvatar}
                                                                    alt={fb.userName || 'User'}
                                                                    className="h-12 w-12 rounded-2xl object-cover shadow-lg"
                                                                />
                                                            ) : (
                                                                <div className="h-12 w-12 rounded-2xl bg-slate-950 text-white flex items-center justify-center font-black text-xs uppercase shadow-lg">
                                                                    {(fb.userName || 'U').charAt(0)}
                                                                </div>
                                                            )}
                                                            <div>
                                                                <h3 className="text-[11px] font-black uppercase tracking-[0.1em] text-slate-900 leading-none mb-2">{fb.userName || 'Skill Nest User'}</h3>
                                                                <p className="text-[9px] font-black uppercase tracking-widest text-teal-600 opacity-80">{fb.role || 'User'}</p>
                                                            </div>
                                                        </div>
                                                        <div className="flex gap-1">
                                                            {[1, 2, 3, 4, 5].map((s) => (
                                                                <Star
                                                                    key={s}
                                                                    size={12}
                                                                    className={`transition-colors ${s <= fb.rating ? 'fill-amber-400 text-amber-400' : 'fill-slate-100 text-slate-100'}`}
                                                                />
                                                            ))}
                                                        </div>
                                                    </div>
                                                    
                                                    <div className="h-px w-full bg-slate-50" />
                                                    
                                                    <p className="text-sm font-medium leading-8 text-slate-600 italic">"{fb.content}"</p>
                                                    
                                                    <div className="flex items-center justify-between text-[9px] font-black uppercase tracking-widest text-slate-400">
                                                        <span>Posted On</span>
                                                        <span>{new Date(fb.createdAt).toLocaleDateString()}</span>
                                                    </div>
                                                </div>
                                            </article>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Right Column: Meta Info */}
                    <aside className="space-y-8 xl:sticky xl:top-36">
                        <section className="relative overflow-hidden rounded-[2.5rem] border border-slate-200 bg-white p-8 shadow-sm group">
                            <div className="absolute top-0 right-0 w-24 h-24 bg-teal-50 rounded-full blur-2xl -mr-12 -mt-12 transition-colors group-hover:bg-teal-100" />
                            <div className="relative z-10 space-y-8">
                                <div className="flex items-center gap-4">
                                    <div className="h-12 w-12 rounded-2xl bg-slate-50 text-slate-900 flex items-center justify-center group-hover:bg-[#0F172A] group-hover:text-white transition-all">
                                        <CheckCircle2 className="h-6 w-6" />
                                    </div>
                                    <h2 className="text-xl font-black tracking-tight text-slate-900 font-manrope uppercase">About Feedback</h2>
                                </div>

                                <div className="space-y-6">
                                    {[
                                        { title: 'Your Voice Matters', desc: 'Interns can share their own real experience.' },
                                        { title: 'Visible to Others', desc: 'Feedback is shown in the public feed.' },
                                        { title: 'Helpful Ratings', desc: 'Ratings help others understand the experience better.' }
                                    ].map((item, idx) => (
                                        <div key={idx} className="space-y-2 border-l-2 border-slate-100 pl-6 hover:border-teal-500 transition-colors">
                                            <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-900">{item.title}</h3>
                                            <p className="text-[11px] font-medium leading-relaxed text-slate-500">{item.desc}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </section>

                        <section className="relative overflow-hidden rounded-[2.5rem] bg-teal-500 p-10 text-[#0F172A] shadow-2xl shadow-teal-500/20 group space-y-8">
                            <div className="absolute bottom-0 right-0 p-12 text-[#0F172A]/10 pointer-events-none group-hover:scale-125 transition-transform">
                                <Heart size={100} />
                            </div>
                            <div className="relative z-10 space-y-6">
                                <h2 className="text-3xl font-black tracking-tighter leading-none font-manrope uppercase italic">Grow with Skill Nest.</h2>
                                <p className="text-[11px] font-black uppercase tracking-widest leading-relaxed opacity-80">
                                    Your feedback helps us improve the internship experience for future users.
                                </p>
                                <Link to="/register" className="inline-flex items-center gap-3 bg-[#0F172A] text-white rounded-2xl px-8 py-4 text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 transition-colors">
                                    Join Skill Nest <ArrowRight className="w-4 h-4" />
                                </Link>
                            </div>
                        </section>
                    </aside>
                </div>
            </div>
        </div>
    );
};

export default FeedbackPage;
