import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
    ArrowLeft,
    Briefcase,
    Calendar,
    Clock3,
    Copy,
    Loader2,
    MapPin,
    MessageSquare,
    Send,
    Wallet,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
    addInternshipComment,
    applyForInternship,
    getInternship,
    getInternshipComments,
    getInternships,
    getMyApplications,
} from '../services/api';
import { notifyError, notifySuccess, notifyWarning } from '../utils/toast';
import { ROLES } from '../utils/authRoles';
import {
    FALLBACK_IMAGE,
    FALLBACK_POSTS,
    findFallbackInternshipById,
    isFallbackInternshipId,
} from '../utils/internshipCatalog';

const formatDate = (value) => {
    if (!value) return 'Not specified';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'Not specified';
    return date.toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
    });
};

const normalizeList = (value, fallback = []) => {
    if (Array.isArray(value)) {
        return value.filter(Boolean);
    }

    if (typeof value === 'string' && value.trim()) {
        return value
            .split('\n')
            .map((item) => item.replace(/^[-*]\s*/, '').trim())
            .filter(Boolean);
    }

    return fallback;
};

const getAvatarText = (name = 'User') =>
    name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join('') || 'U';

export default function InternshipDetailPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [internship, setInternship] = useState(null);
    const [relatedInternships, setRelatedInternships] = useState([]);
    const [comments, setComments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [commentsLoading, setCommentsLoading] = useState(true);
    const [hasApplied, setHasApplied] = useState(false);
    const [commentText, setCommentText] = useState('');
    const [submittingApplication, setSubmittingApplication] = useState(false);
    const [postingComment, setPostingComment] = useState(false);
    const hasShownDetailsErrorRef = useRef(false);
    const hasShownCommentsWarningRef = useRef(false);

    useEffect(() => {
        const fetchDetails = async () => {
            setLoading(true);

            if (isFallbackInternshipId(id)) {
                const fallbackInternship = findFallbackInternshipById(id);
                setInternship(fallbackInternship);
                setRelatedInternships(
                    FALLBACK_POSTS.filter((post) => post._id !== id)
                        .filter(
                            (post) =>
                                post.category === fallbackInternship?.category ||
                                post.companyName === fallbackInternship?.companyName,
                        )
                        .slice(0, 3),
                );
                setHasApplied(false);
                setLoading(false);
                return;
            }

            try {
                const requests = [getInternship(id), getInternships()];

                if (user?.role === ROLES.INTERN) {
                    requests.push(getMyApplications());
                }

                const [internshipRes, internshipsRes, applicationsRes] = await Promise.all(requests);
                const currentInternship = internshipRes.data;
                const allInternships = Array.isArray(internshipsRes.data) ? internshipsRes.data : [];

                setInternship(currentInternship);
                setRelatedInternships(
                    allInternships
                        .filter((post) => post._id !== currentInternship._id)
                        .filter(
                            (post) =>
                                post.category === currentInternship.category ||
                                post.companyName === currentInternship.companyName
                        )
                        .slice(0, 3),
                );

                if (applicationsRes?.data) {
                    setHasApplied(
                        applicationsRes.data.some((application) => {
                            const internshipId = application.internshipId?._id || application.internshipId;
                            return internshipId === id;
                        }),
                    );
                } else {
                    setHasApplied(false);
                }
            } catch (error) {
                if (!hasShownDetailsErrorRef.current) {
                    hasShownDetailsErrorRef.current = true;
                    notifyError(error.response?.data?.message || 'Unable to load internship details right now.', 'Details load failed');
                }
            } finally {
                setLoading(false);
            }
        };

        hasShownDetailsErrorRef.current = false;
        fetchDetails();
    }, [id, user]);

    useEffect(() => {
        const fetchComments = async () => {
            setCommentsLoading(true);

            if (isFallbackInternshipId(id)) {
                setComments([]);
                setCommentsLoading(false);
                return;
            }

            try {
                const { data } = await getInternshipComments(id);
                setComments(Array.isArray(data) ? data : []);
            } catch (error) {
                setComments([]);
                if (!hasShownCommentsWarningRef.current) {
                    hasShownCommentsWarningRef.current = true;
                    notifyWarning('Comments are temporarily unavailable for this internship.', 'Comments unavailable');
                }
            } finally {
                setCommentsLoading(false);
            }
        };

        hasShownCommentsWarningRef.current = false;
        fetchComments();
    }, [id]);

    const requirementItems = useMemo(
        () =>
            normalizeList(internship?.requirements, [
                'Strong communication and collaboration skills',
                'Ability to learn quickly in a professional environment',
                'Commitment to internship timelines and responsibilities',
            ]),
        [internship],
    );

    const responsibilityItems = useMemo(
        () =>
            normalizeList(internship?.responsibilities, [
                'Support the team with day-to-day project tasks',
                'Participate in reviews, updates, and team coordination',
                'Contribute to deliverables with guidance from mentors',
            ]),
        [internship],
    );

    const skillItems = useMemo(() => normalizeList(internship?.skills), [internship]);

    const handleApply = async () => {
        if (!user) {
            notifyWarning('Please sign in before applying for an internship.', 'Login required');
            navigate('/login', { state: { from: `/internships/${id}` } });
            return;
        }

        if (user.role !== ROLES.INTERN) {
            notifyError('Only intern accounts can apply for internships.', 'Unauthorized');
            return;
        }

        if (isFallbackInternshipId(id)) {
            notifyWarning('Applications are available only for live internship posts connected to the backend.', 'Demo listing');
            return;
        }

        setSubmittingApplication(true);
        try {
            await applyForInternship({ internshipId: id });
            setHasApplied(true);
            notifySuccess('Your internship application was submitted successfully.', 'Application submitted');
        } catch (error) {
            notifyError(error.response?.data?.message || 'Failed to submit application.', 'Application failed');
        } finally {
            setSubmittingApplication(false);
        }
    };

    const handleShare = async () => {
        try {
            await navigator.clipboard.writeText(window.location.href);
            notifySuccess('Internship link copied to your clipboard.', 'Link copied');
        } catch (error) {
            notifyWarning('Unable to copy the internship link automatically.', 'Copy failed');
        }
    };

    const handlePostComment = async () => {
        if (!user) {
            notifyWarning('Please sign in to post a comment.', 'Login required');
            navigate('/login', { state: { from: `/internships/${id}` } });
            return;
        }

        if (!commentText.trim()) {
            notifyWarning('Comment cannot be empty.', 'Validation');
            return;
        }

        if (isFallbackInternshipId(id)) {
            notifyWarning('Comments are disabled for sample internship cards.', 'Demo listing');
            return;
        }

        setPostingComment(true);
        try {
            const { data } = await addInternshipComment(id, commentText.trim());
            setComments((currentComments) => [data, ...currentComments]);
            setCommentText('');
            notifySuccess('Your comment was posted.', 'Comment added');
        } catch (error) {
            notifyError(error.response?.data?.message || 'Failed to post comment.', 'Comment failed');
        } finally {
            setPostingComment(false);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center py-24">
                <Loader2 className="h-10 w-10 animate-spin text-[#18C08F]" />
            </div>
        );
    }

    if (!internship) {
        return (
            <div className="mx-auto max-w-4xl px-4 py-16 text-center">
                <h1 className="text-3xl font-black text-slate-900">Internship not found</h1>
                <p className="mt-3 text-slate-500">The internship you selected could not be matched to a valid post.</p>
                <button
                    type="button"
                    onClick={() => navigate('/internships')}
                    className="mt-6 rounded-2xl bg-[#0F172A] px-6 py-3 text-sm font-black uppercase tracking-[0.16em] text-white transition hover:bg-[#14B8A6] hover:text-slate-900"
                >
                    Back to Internships
                </button>
            </div>
        );
    }

    return (
        <div className="mx-auto w-full max-w-[1400px] px-4 py-8 sm:px-6 lg:px-8">
            <button
                type="button"
                onClick={() => navigate('/internships')}
                className="mb-6 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-700 shadow-sm transition hover:border-teal-300 hover:text-teal-700"
            >
                <ArrowLeft className="h-4 w-4" />
                Back to Internships
            </button>

            <section className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-[0_20px_60px_rgba(15,23,42,0.08)]">
                <div className="relative h-[260px] w-full sm:h-[340px] lg:h-[420px]">
                    <img
                        src={internship.image || FALLBACK_IMAGE}
                        alt={internship.title}
                        className="h-full w-full object-cover"
                        onError={(event) => {
                            event.currentTarget.src = FALLBACK_IMAGE;
                        }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/70 to-slate-950/35" />

                    <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 lg:p-10">
                        <div className="inline-block max-w-5xl rounded-[1.75rem] border border-white/10 bg-slate-950/45 p-5 shadow-[0_20px_50px_rgba(0,0,0,0.35)] backdrop-blur-md sm:p-6 lg:p-7">
                            <div className="flex flex-wrap items-center gap-3">
                                <span className="rounded-full bg-white/15 px-4 py-2 text-[11px] font-black uppercase tracking-[0.18em] text-white backdrop-blur-md">
                                    {internship.internshipType || internship.type || 'Internship'}
                                </span>
                                <span className="rounded-full bg-teal-400/20 px-4 py-2 text-[11px] font-black uppercase tracking-[0.18em] text-teal-100 backdrop-blur-md">
                                    {internship.category || 'Internship Opportunity'}
                                </span>
                            </div>
                            <h1
                                className="mt-5 max-w-4xl text-3xl font-black tracking-tight !text-white [text-shadow:0_6px_24px_rgba(0,0,0,0.7)] sm:text-4xl lg:text-5xl"
                                style={{ color: '#ffffff' }}
                            >
                                {internship.title}
                            </h1>
                            <p
                                className="mt-3 text-sm font-bold uppercase tracking-[0.2em] !text-teal-100 [text-shadow:0_4px_18px_rgba(0,0,0,0.65)]"
                                style={{ color: '#ccfbf1' }}
                            >
                                {internship.companyName}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="grid gap-8 p-6 lg:grid-cols-[minmax(0,2fr)_360px] lg:p-8">
                    <div className="space-y-8">
                        <section className="rounded-[1.75rem] border border-slate-200 bg-slate-50 p-5 sm:p-6">
                            <h2 className="text-xl font-black text-slate-900">Full Job Description</h2>
                            <p className="mt-4 whitespace-pre-line text-sm leading-7 text-slate-600">
                                {internship.description || 'No detailed description is available for this internship yet.'}
                            </p>
                        </section>

                        <div className="grid gap-6 xl:grid-cols-2">
                            <section className="rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                                <h2 className="text-xl font-black text-slate-900">Requirements / Qualifications</h2>
                                <ul className="mt-4 space-y-3">
                                    {requirementItems.map((item) => (
                                        <li key={item} className="flex items-start gap-3 text-sm leading-6 text-slate-600">
                                            <span className="mt-2 h-2.5 w-2.5 rounded-full bg-teal-500" />
                                            <span>{item}</span>
                                        </li>
                                    ))}
                                </ul>
                            </section>

                            <section className="rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                                <h2 className="text-xl font-black text-slate-900">Responsibilities</h2>
                                <ul className="mt-4 space-y-3">
                                    {responsibilityItems.map((item) => (
                                        <li key={item} className="flex items-start gap-3 text-sm leading-6 text-slate-600">
                                            <span className="mt-2 h-2.5 w-2.5 rounded-full bg-[#0F172A]" />
                                            <span>{item}</span>
                                        </li>
                                    ))}
                                </ul>
                            </section>
                        </div>

                        <section className="rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                            <h2 className="text-xl font-black text-slate-900">Company Overview</h2>
                            <p className="mt-4 text-sm leading-7 text-slate-600">
                                {internship.companyOverview || `${internship.companyName} is currently offering internship opportunities for students and early-career talent.`}
                            </p>
                        </section>

                        <section className="rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                            <div className="flex items-center gap-3">
                                <MessageSquare className="h-5 w-5 text-teal-600" />
                                <h2 className="text-xl font-black text-slate-900">Comments</h2>
                            </div>

                            <div className="mt-5 rounded-[1.5rem] border border-slate-200 bg-slate-50 p-4 sm:p-5">
                                <textarea
                                    rows={4}
                                    value={commentText}
                                    onChange={(event) => setCommentText(event.target.value)}
                                    placeholder={user ? 'Write your comment about this internship...' : 'Sign in to join the discussion...'}
                                    className="w-full resize-none rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-teal-400"
                                />
                                <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                    <p className="text-sm text-slate-500">
                                        {user ? 'Your comment will appear immediately under this internship post.' : 'You can read comments now, but you need to log in to post.'}
                                    </p>
                                    <button
                                        type="button"
                                        onClick={handlePostComment}
                                        disabled={postingComment}
                                        className="inline-flex min-w-[150px] items-center justify-center gap-2 rounded-2xl bg-[#0F172A] px-5 py-3 text-sm font-black uppercase tracking-[0.16em] !text-white transition hover:bg-[#14B8A6] hover:!text-slate-900 disabled:cursor-not-allowed disabled:opacity-70"
                                        style={{ color: '#ffffff' }}
                                    >
                                        {postingComment ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                                        Post Comment
                                    </button>
                                </div>
                            </div>

                            <div className="mt-6 space-y-4">
                                {commentsLoading ? (
                                    <div className="flex justify-center py-8">
                                        <Loader2 className="h-8 w-8 animate-spin text-[#18C08F]" />
                                    </div>
                                ) : comments.length === 0 ? (
                                    <div className="rounded-[1.5rem] border border-dashed border-slate-200 bg-slate-50 px-5 py-8 text-center text-sm font-medium text-slate-500">
                                        No comments yet. Be the first to comment.
                                    </div>
                                ) : (
                                    comments.map((comment) => (
                                        <article
                                            key={comment._id}
                                            className="rounded-[1.5rem] border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
                                        >
                                            <div className="flex items-start gap-4">
                                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#0F172A] text-sm font-black text-white">
                                                    {getAvatarText(comment.userName)}
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                                                        <h3 className="text-sm font-black uppercase tracking-[0.12em] text-slate-900">
                                                            {comment.userName}
                                                        </h3>
                                                        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">
                                                            {formatDate(comment.createdAt)}
                                                        </p>
                                                    </div>
                                                    <p className="mt-3 text-sm leading-7 text-slate-600">{comment.commentText}</p>
                                                </div>
                                            </div>
                                        </article>
                                    ))
                                )}
                            </div>
                        </section>

                        {relatedInternships.length > 0 && (
                            <section className="rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
                                <h2 className="text-xl font-black text-slate-900">Related Internships</h2>
                                <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                                    {relatedInternships.map((post) => (
                                        <Link
                                            key={post._id}
                                            to={`/internships/${post._id}`}
                                            className="rounded-[1.5rem] border border-slate-200 bg-slate-50 p-4 transition hover:border-teal-300 hover:bg-white"
                                        >
                                            <p className="text-xs font-black uppercase tracking-[0.18em] text-teal-700">
                                                {post.category || 'Internship'}
                                            </p>
                                            <h3 className="mt-2 text-lg font-black text-slate-900">{post.title}</h3>
                                            <p className="mt-1 text-sm font-semibold text-slate-500">{post.companyName}</p>
                                            <p className="mt-3 text-sm text-slate-600">{post.location || 'Location not specified'}</p>
                                        </Link>
                                    ))}
                                </div>
                            </section>
                        )}
                    </div>

                    <aside className="space-y-6">
                        <section className="sticky top-24 rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-[0_16px_45px_rgba(15,23,42,0.08)] sm:p-6">
                            <h2 className="text-xl font-black text-slate-900">Internship Snapshot</h2>

                            <div className="mt-6 space-y-4">
                                <div className="flex items-start gap-3 text-sm text-slate-600">
                                    <Wallet className="mt-0.5 h-5 w-5 text-teal-600" />
                                    <div>
                                        <p className="text-xs font-black uppercase tracking-[0.16em] text-slate-400">Salary / Stipend</p>
                                        <p className="mt-1 font-semibold text-slate-900">{internship.stipend || 'Not specified'}</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3 text-sm text-slate-600">
                                    <MapPin className="mt-0.5 h-5 w-5 text-teal-600" />
                                    <div>
                                        <p className="text-xs font-black uppercase tracking-[0.16em] text-slate-400">Location</p>
                                        <p className="mt-1 font-semibold text-slate-900">{internship.location || 'Not specified'}</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3 text-sm text-slate-600">
                                    <Briefcase className="mt-0.5 h-5 w-5 text-teal-600" />
                                    <div>
                                        <p className="text-xs font-black uppercase tracking-[0.16em] text-slate-400">Job Type</p>
                                        <p className="mt-1 font-semibold text-slate-900">{internship.internshipType || internship.type || 'Not specified'}</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3 text-sm text-slate-600">
                                    <Clock3 className="mt-0.5 h-5 w-5 text-teal-600" />
                                    <div>
                                        <p className="text-xs font-black uppercase tracking-[0.16em] text-slate-400">Duration</p>
                                        <p className="mt-1 font-semibold text-slate-900">{internship.duration || 'Not specified'}</p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-3 text-sm text-slate-600">
                                    <Calendar className="mt-0.5 h-5 w-5 text-teal-600" />
                                    <div>
                                        <p className="text-xs font-black uppercase tracking-[0.16em] text-slate-400">Application Deadline</p>
                                        <p className="mt-1 font-semibold text-slate-900">{formatDate(internship.applicationDeadline || internship.deadline)}</p>
                                    </div>
                                </div>
                            </div>

                            {skillItems.length > 0 && (
                                <div className="mt-6">
                                    <p className="text-xs font-black uppercase tracking-[0.16em] text-slate-400">Skills / Keywords</p>
                                    <div className="mt-3 flex flex-wrap gap-2">
                                        {skillItems.map((skill) => (
                                            <span
                                                key={skill}
                                                className="rounded-full bg-teal-50 px-3 py-2 text-xs font-black uppercase tracking-[0.12em] text-teal-700"
                                            >
                                                {skill}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div className="mt-8 space-y-3">
                                {hasApplied ? (
                                    <button
                                        type="button"
                                        disabled
                                        className="inline-flex w-full items-center justify-center rounded-2xl bg-slate-200 px-5 py-3 text-sm font-black uppercase tracking-[0.16em] text-slate-500"
                                    >
                                        Already Applied
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={handleApply}
                                        disabled={submittingApplication || internship.status === 'closed'}
                                        className="inline-flex w-full items-center justify-center rounded-2xl bg-[#14B8A6] px-5 py-3 text-sm font-black uppercase tracking-[0.16em] text-slate-950 transition hover:bg-[#0F172A] hover:text-white disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
                                    >
                                        {submittingApplication ? 'Submitting...' : internship.status === 'closed' ? 'Applications Closed' : 'Apply Now'}
                                    </button>
                                )}

                                <button
                                    type="button"
                                    onClick={handleShare}
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-black uppercase tracking-[0.16em] text-slate-700 transition hover:border-teal-300 hover:text-teal-700"
                                >
                                    <Copy className="h-4 w-4" />
                                    Share Internship
                                </button>
                            </div>
                        </section>
                    </aside>
                </div>
            </section>
        </div>
    );
}
