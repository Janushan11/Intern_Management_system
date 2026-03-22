import { useState, useEffect } from 'react';
import { submitFeedback, getFeedback } from '../services/api';

const StarRating = ({ value, onChange }) => (
    <div className="flex gap-2">
        {[1, 2, 3, 4, 5].map((star) => (
            <button key={star} type="button" onClick={() => onChange(star)}
                className={`text-3xl transition-transform hover:scale-110 ${star <= value ? 'text-status-warning' : 'text-border-gray/40'}`}>
                ★
            </button>
        ))}
    </div>
);

const FeedbackPage = () => {
    const [form, setForm] = useState({ rating: 0, content: '', workEnvironment: '', learningJourney: '' });
    const [loading, setLoading] = useState(false);
    const [msg, setMsg] = useState({ text: '', type: '' });
    const [myFeedback, setMyFeedback] = useState([]);
    const [loadingFeedback, setLoadingFeedback] = useState(true);

    useEffect(() => {
        fetchFeedback();
    }, []);

    const fetchFeedback = async () => {
        try {
            const { data } = await getFeedback();
            setMyFeedback(data);
        } catch {
            // ignore
        } finally {
            setLoadingFeedback(false);
        }
    };

    const showMsg = (text, type = 'success') => {
        setMsg({ text, type });
        setTimeout(() => setMsg({ text: '', type: '' }), 3500);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (form.rating === 0) return showMsg('Please select a rating', 'error');
        setLoading(true);
        try {
            await submitFeedback(form);
            showMsg('Feedback submitted successfully! Thank you.');
            setForm({ rating: 0, content: '', workEnvironment: '', learningJourney: '' });
            fetchFeedback();
        } catch (err) {
            showMsg(err.response?.data?.message || 'Submission failed', 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-page-bg pt-24 pb-12 px-4">
            <div className="max-w-3xl mx-auto space-y-8">
                {/* Header */}
                <div>
                    <h1 className="text-3xl font-bold text-nav-navy tracking-tight">Share Your Feedback</h1>
                    <p className="text-text-secondary mt-2 font-medium">Your insights help us shape a better internship experience for everyone.</p>
                </div>

                {/* Notification */}
                {msg.text && (
                    <div className={`px-5 py-4 rounded-xl text-sm font-bold border shadow-sm ${msg.type === 'error' ? 'bg-status-danger/10 border-status-danger/20 text-status-danger' : 'bg-status-success/10 border-status-success/20 text-status-success'}`}>
                        {msg.text}
                    </div>
                )}

                {/* Feedback Form */}
                <form onSubmit={handleSubmit} className="bg-card-white border border-border-gray rounded-3xl p-8 space-y-8 shadow-sm">
                    <div>
                        <label className="block text-nav-navy text-sm font-bold mb-3.5">Overall Rating *</label>
                        <StarRating value={form.rating} onChange={(v) => setForm({ ...form, rating: v })} />
                    </div>
                    <div>
                        <label className="block text-nav-navy text-sm font-bold mb-2.5">Internship Experience *</label>
                        <textarea id="feedback-content" value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })}
                            required rows={4} placeholder="Describe your overall internship experience..."
                            className="w-full bg-white border border-border-gray text-nav-navy placeholder-text-muted rounded-xl px-5 py-4 text-sm focus:outline-none focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/5 transition-all resize-none font-medium leading-relaxed" />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-nav-navy text-sm font-bold mb-2.5">Work Environment</label>
                            <textarea id="feedback-work" value={form.workEnvironment} onChange={(e) => setForm({ ...form, workEnvironment: e.target.value })}
                                rows={3} placeholder="Comment on culture, support..."
                                className="w-full bg-white border border-border-gray text-nav-navy placeholder-text-muted rounded-xl px-5 py-4 text-sm focus:outline-none focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/5 transition-all resize-none font-medium" />
                        </div>
                        <div>
                            <label className="block text-nav-navy text-sm font-bold mb-2.5">Learning Journey</label>
                            <textarea id="feedback-learning" value={form.learningJourney} onChange={(e) => setForm({ ...form, learningJourney: e.target.value })}
                                rows={3} placeholder="What did you learn?"
                                className="w-full bg-white border border-border-gray text-nav-navy placeholder-text-muted rounded-xl px-5 py-4 text-sm focus:outline-none focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/5 transition-all resize-none font-medium" />
                        </div>
                    </div>
                    <button id="submit-feedback" type="submit" disabled={loading}
                        className="w-full bg-brand-primary hover:bg-[#13A97D] disabled:opacity-50 text-white font-bold rounded-xl py-4 transition-all shadow-lg shadow-brand-primary/20 text-sm tracking-wide">
                        {loading ? 'Submitting...' : 'Submit Feedback'}
                    </button>
                </form>

                {/* My Previous Feedback */}
                {!loadingFeedback && myFeedback.length > 0 && (
                    <div className="pt-4">
                        <h2 className="text-xl font-bold text-nav-navy mb-5 flex items-center gap-2">
                            Your Previous Feedback <span className="px-2 py-0.5 bg-brand-primary/10 text-brand-primary text-xs rounded-full font-bold">{myFeedback.length}</span>
                        </h2>
                        <div className="space-y-4">
                            {myFeedback.map((fb) => (
                                <div key={fb._id} className="bg-card-white border border-border-gray rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
                                    <div className="flex items-center justify-between mb-4">
                                        <div className="flex gap-1">
                                            {[1, 2, 3, 4, 5].map(s => (
                                                <span key={s} className={`text-xl ${s <= fb.rating ? 'text-status-warning' : 'text-border-gray/30'}`}>★</span>
                                            ))}
                                        </div>
                                        <span className="text-text-muted text-xs font-bold uppercase tracking-wider">{new Date(fb.createdAt).toLocaleDateString()}</span>
                                    </div>
                                    <p className="text-text-secondary text-sm font-medium leading-relaxed italic">"{fb.content}"</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default FeedbackPage;
