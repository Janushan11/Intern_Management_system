import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Star } from 'lucide-react';
import { submitFeedback, getFeedback } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { notifyError, notifySuccess, notifyWarning } from '../utils/toast';
import { ROLES } from '../utils/authRoles';

const StarRating = ({ value, onChange }) => (
    <div className="flex gap-2">
        {[1, 2, 3, 4, 5].map((star) => (
            <button
                key={star}
                type="button"
                onClick={() => onChange(star)}
                aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
                className="transition-transform hover:scale-110"
            >
                <Star
                    className={`h-8 w-8 transition-colors ${
                        star <= value
                            ? 'fill-[#F4B400] text-[#F4B400]'
                            : 'fill-transparent text-slate-400 hover:text-[#F4B400]'
                    }`}
                />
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
            notifyWarning('Please sign in with an intern account to submit feedback.', 'Login required');
            navigate('/login', { state: { from: '/feedback' } });
            return;
        }
        if (user.role !== ROLES.INTERN) {
            notifyWarning('Feedback submissions are limited to intern accounts.', 'Intern access only');
            return;
        }
        if (form.rating === 0) {
            notifyWarning('Please select a rating before submitting feedback.', 'Rating required');
            return;
        }
        setLoading(true);
        try {
            await submitFeedback(form);
            notifySuccess('Your feedback has been submitted successfully.', 'Feedback received');
            setForm({ rating: 0, content: '', workEnvironment: '', learningJourney: '' });
            fetchFeedback();
        } catch (err) {
            notifyError(err.response?.data?.message || 'Submission failed', 'Feedback failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-page-bg pt-24 pb-12 px-4">
            <div className="max-w-5xl mx-auto space-y-8">
                <div>
                    <h1 className="text-3xl font-bold text-nav-navy tracking-tight">Platform Feedback</h1>
                    <p className="text-text-secondary mt-2 font-medium">
                        Read public feedback shared by the Skill Nest community and contribute your own after signing in.
                    </p>
                </div>

                {!user && (
                    <div className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm font-semibold text-amber-900">
                        You can view feedback, but only signed-in users can submit feedback.
                        <Link to="/login" className="ml-2 font-black underline underline-offset-4">Sign in</Link>
                    </div>
                )}

                {user?.role === ROLES.INTERN ? (
                    <form onSubmit={handleSubmit} className="bg-card-white border border-border-gray rounded-3xl p-8 space-y-8 shadow-sm">
                        <div>
                            <label className="block text-nav-navy text-sm font-bold mb-3.5">Overall Rating *</label>
                            <StarRating value={form.rating} onChange={(v) => setForm({ ...form, rating: v })} />
                        </div>
                        <div>
                            <label className="block text-nav-navy text-sm font-bold mb-2.5">Internship Experience *</label>
                            <textarea
                                id="feedback-content"
                                value={form.content}
                                onChange={(e) => setForm({ ...form, content: e.target.value })}
                                required
                                rows={4}
                                placeholder="Describe your overall internship experience..."
                                className="w-full bg-white border border-border-gray text-nav-navy placeholder-text-muted rounded-xl px-5 py-4 text-sm focus:outline-none focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/5 transition-all resize-none font-medium leading-relaxed"
                            />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-nav-navy text-sm font-bold mb-2.5">Work Environment</label>
                                <textarea
                                    id="feedback-work"
                                    value={form.workEnvironment}
                                    onChange={(e) => setForm({ ...form, workEnvironment: e.target.value })}
                                    rows={3}
                                    placeholder="Comment on culture, support..."
                                    className="w-full bg-white border border-border-gray text-nav-navy placeholder-text-muted rounded-xl px-5 py-4 text-sm focus:outline-none focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/5 transition-all resize-none font-medium"
                                />
                            </div>
                            <div>
                                <label className="block text-nav-navy text-sm font-bold mb-2.5">Learning Journey</label>
                                <textarea
                                    id="feedback-learning"
                                    value={form.learningJourney}
                                    onChange={(e) => setForm({ ...form, learningJourney: e.target.value })}
                                    rows={3}
                                    placeholder="What did you learn?"
                                    className="w-full bg-white border border-border-gray text-nav-navy placeholder-text-muted rounded-xl px-5 py-4 text-sm focus:outline-none focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/5 transition-all resize-none font-medium"
                                />
                            </div>
                        </div>
                        <button
                            id="submit-feedback"
                            type="submit"
                            disabled={loading}
                            className="w-full rounded-xl bg-[#14B8A6] py-4 text-sm font-bold tracking-wide text-white transition-all shadow-lg shadow-[#14B8A6]/20 hover:bg-[#0F172A] disabled:opacity-50"
                        >
                            {loading ? 'Submitting...' : 'Submit Feedback'}
                        </button>
                    </form>
                ) : (
                    <div className="bg-card-white border border-border-gray rounded-3xl p-8 shadow-sm">
                        <h2 className="text-xl font-bold text-nav-navy">Feedback Submission</h2>
                        <p className="mt-3 text-sm font-medium text-text-secondary">
                            You can read feedback here, but only signed-in users can submit feedback.
                        </p>
                        <Link to="/login" className="inline-flex mt-5 rounded-xl bg-[#14B8A6] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-[#14B8A6]/20 transition hover:bg-[#0F172A]">
                            Sign In
                        </Link>
                    </div>
                )}

                {!loadingFeedback && (
                    <div className="pt-2">
                        <h2 className="text-xl font-bold text-nav-navy mb-5 flex items-center gap-2">
                            Public Feedback
                            <span className="px-2 py-0.5 bg-brand-primary/10 text-brand-primary text-xs rounded-full font-bold">
                                {feedbackEntries.length}
                            </span>
                        </h2>

                        {feedbackEntries.length === 0 ? (
                            <div className="bg-card-white border border-border-gray rounded-2xl p-6 text-sm font-medium text-text-muted">
                                No public feedback is available yet.
                            </div>
                        ) : (
                            <div className="grid gap-4 md:grid-cols-2">
                                {feedbackEntries.map((fb) => (
                                    <div key={fb._id} className="bg-card-white border border-border-gray rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
                                        <div className="flex items-start justify-between gap-3 mb-4">
                                            <div>
                                                <p className="text-nav-navy text-sm font-bold">{fb.userName || 'Skill Nest User'}</p>
                                                <p className="text-[11px] font-bold uppercase tracking-wider text-brand-primary">{fb.role || 'Intern'}</p>
                                            </div>
                                            <span className="text-text-muted text-xs font-bold uppercase tracking-wider">
                                                {new Date(fb.createdAt).toLocaleDateString()}
                                            </span>
                                        </div>
                                        <div className="flex gap-1 mb-4">
                                            {[1, 2, 3, 4, 5].map((s) => (
                                                <Star
                                                    key={s}
                                                    className={`h-5 w-5 ${s <= fb.rating ? 'fill-[#F4B400] text-[#F4B400]' : 'fill-transparent text-slate-300'}`}
                                                />
                                            ))}
                                        </div>
                                        <p className="text-text-secondary text-sm font-medium leading-relaxed italic">"{fb.content}"</p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default FeedbackPage;
