import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Loader2, MapPin, Star, Wallet } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getFeedback, getInternships } from '../services/api';
import heroVideo from '../assets/Video_Generation_Successful.mp4';
import { FALLBACK_IMAGE, FALLBACK_POSTS } from '../utils/internshipCatalog';

const publicHighlights = [
    {
        icon: 'domain',
        title: 'Verified Internships',
        description: 'Browse curated opportunities from trusted companies and growing teams.',
    },
    {
        icon: 'school',
        title: 'Skill Growth',
        description: 'Build your profile, track progress, and prepare for competitive roles.',
    },
    {
        icon: 'groups',
        title: 'Supervisor Support',
        description: 'Stay connected with mentors, reviews, and structured feedback loops.',
    },
];

const flowSteps = [
    'Discover internship opportunities and review requirements clearly.',
    'Build a stronger profile with assessments, blogs, and CV updates.',
    'Coordinate with supervisors and feedback channels as your journey progresses.',
];

const TESTIMONIALS = [
    {
        _id: 'review-1',
        name: 'Nethmi Perera',
        role: 'Intern',
        rating: 5,
        content: 'Skill Nest made it much easier to move from searching internships to actually preparing my CV and applying with confidence.',
    },
    {
        _id: 'review-2',
        name: 'Kasun Silva',
        role: 'Supervisor',
        rating: 4,
        content: 'The platform keeps student progress, communication, and review touchpoints much more organized than manual follow-ups.',
    },
    {
        _id: 'review-3',
        name: 'Amanda Fernando',
        role: 'HR',
        rating: 5,
        content: 'It gives a clean view of internship opportunities and helps connect students with structured guidance across the process.',
    },
];

const resolveInternshipImage = (post) =>
    post.image || post.thumbnail || post.logo || post.companyLogo || FALLBACK_IMAGE;

const resolveStipend = (post) =>
    post.stipend || post.salary || post.salaryRange || post.compensation || 'Stipend not specified';

const resolveCompany = (post) => post.companyName || post.company || post.organization || 'Company not specified';

const resolveShortDescription = (post) =>
    post.shortDescription || post.description || 'Explore this internship opportunity and review the full requirements in the detailed view.';

const getAvatarLabel = (name = 'User') =>
    name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join('') || 'U';

const normalizeFeedback = (feedback) => ({
    _id: feedback._id,
    name: feedback.userName || feedback.name || 'Skill Nest User',
    role: feedback.role || feedback.userRole || 'Intern',
    rating: Number(feedback.rating) || 5,
    content:
        feedback.content ||
        feedback.review ||
        feedback.message ||
        'Skill Nest offers a smoother internship discovery and progress experience.',
});

const HomePage = () => {
    const { user } = useAuth();
    const isIntern = user?.role?.toLowerCase() === 'intern';

    const [featuredInternships, setFeaturedInternships] = useState(FALLBACK_POSTS.slice(0, 4));
    const [reviews, setReviews] = useState(TESTIMONIALS);
    const [loadingInternships, setLoadingInternships] = useState(true);
    const [loadingReviews, setLoadingReviews] = useState(true);

    useEffect(() => {
        const fetchFeaturedInternships = async () => {
            setLoadingInternships(true);
            try {
                const { data } = await getInternships();
                if (Array.isArray(data) && data.length > 0) {
                    setFeaturedInternships(data.slice(0, 4));
                } else {
                    setFeaturedInternships(FALLBACK_POSTS.slice(0, 4));
                }
            } catch (error) {
                setFeaturedInternships(FALLBACK_POSTS.slice(0, 4));
            } finally {
                setLoadingInternships(false);
            }
        };

        const fetchReviews = async () => {
            setLoadingReviews(true);
            try {
                const { data } = await getFeedback();
                if (Array.isArray(data) && data.length > 0) {
                    setReviews(data.slice(0, 3).map(normalizeFeedback));
                } else {
                    setReviews(TESTIMONIALS);
                }
            } catch (error) {
                setReviews(TESTIMONIALS);
            } finally {
                setLoadingReviews(false);
            }
        };

        fetchFeaturedInternships();
        fetchReviews();
    }, []);

    const heroPrimaryAction = useMemo(() => (isIntern ? '/internships' : '/internships'), [isIntern]);
    const heroSecondaryAction = useMemo(() => (isIntern ? '/cv-builder' : '/register'), [isIntern]);

    return (
        <div className="space-y-8">
            <section className="relative overflow-hidden rounded-[2rem] border border-slate-200 bg-[#0f172a] px-6 py-10 text-white shadow-[0_24px_80px_rgba(15,23,42,0.18)] sm:px-10 lg:px-14 lg:py-14">
                <video
                    className="absolute inset-0 h-full w-full object-cover"
                    src={heroVideo}
                    autoPlay
                    loop
                    muted
                    playsInline
                />
                <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(15,23,42,0.9)_0%,rgba(18,48,74,0.76)_52%,rgba(20,184,166,0.68)_100%)]" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_22%,rgba(56,189,248,0.12),transparent_26%),radial-gradient(circle_at_84%_20%,rgba(45,212,191,0.16),transparent_24%),radial-gradient(circle_at_72%_78%,rgba(15,23,42,0.22),transparent_28%)]" />
                <div className="absolute -left-16 top-10 h-40 w-40 rounded-full bg-teal-400/20 blur-3xl" />
                <div className="absolute right-0 top-0 h-56 w-56 rounded-full bg-cyan-300/10 blur-3xl" />
                <div className="relative grid gap-10 lg:grid-cols-[1.3fr_0.9fr] lg:items-center">
                    <div>
                        <p className="text-xs font-black uppercase tracking-[0.35em] text-teal-300/80">Skill Nest Home</p>
                        <h1 className="mt-4 max-w-3xl text-4xl font-black leading-tight tracking-tight sm:text-5xl">
                            {isIntern ? 'Welcome back to your internship journey.' : 'Launch your internship journey from one place.'}
                        </h1>
                        <p className="mt-5 max-w-2xl text-sm font-medium leading-7 text-slate-200 sm:text-base">
                            {isIntern
                                ? 'Access your internship tools, monitor progress, and move quickly between assessments, applications, and supervisor support.'
                                : 'Discover internships, build readiness, and move from search to application with a cleaner workflow.'}
                        </p>

                        <div className="mt-8 flex flex-wrap gap-3">
                            <Link
                                to={heroPrimaryAction}
                                className="inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-black uppercase tracking-widest text-slate-900 transition-all hover:bg-teal-300"
                            >
                                <span className="material-symbols-outlined text-[18px]">rocket_launch</span>
                                {isIntern ? 'Start Exploring' : 'Start Exploring'}
                            </Link>
                            <Link
                                to={heroSecondaryAction}
                                className="inline-flex items-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-black uppercase tracking-widest text-white transition-all hover:bg-white/15"
                            >
                                <span className="material-symbols-outlined text-[18px]">
                                    {isIntern ? 'description' : 'person_add'}
                                </span>
                                {isIntern ? 'Open CV Builder' : 'Create Account'}
                            </Link>
                        </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
                        {publicHighlights.map((item) => (
                            <div
                                key={item.title}
                                className="rounded-[1.75rem] border border-white/10 bg-white/10 p-5 backdrop-blur-md shadow-[0_18px_40px_rgba(15,23,42,0.16)] transition-all hover:-translate-y-1 hover:bg-white/14 hover:shadow-[0_24px_55px_rgba(15,23,42,0.24)]"
                            >
                                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-teal-200">
                                    <span className="material-symbols-outlined text-[22px]">{item.icon}</span>
                                </div>
                                <h2 className="mt-4 text-base font-black uppercase tracking-wide">{item.title}</h2>
                                <p className="mt-2 text-sm leading-6 text-slate-200/85">{item.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="text-xs font-black uppercase tracking-[0.28em] text-teal-600">Featured Internships</p>
                        <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-900">Explore highlighted opportunities</h2>
                        <p className="mt-2 max-w-2xl text-sm font-medium leading-6 text-slate-500">
                            Start with a curated set of internship roles across technology, business, and growth-focused fields.
                        </p>
                    </div>
                    <Link
                        to="/internships"
                        className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 px-5 py-3 text-sm font-black uppercase tracking-[0.16em] text-slate-700 transition hover:border-teal-300 hover:text-teal-700"
                    >
                        View All
                    </Link>
                </div>

                <div className="mt-8">
                    {loadingInternships ? (
                        <div className="flex min-h-[260px] items-center justify-center rounded-[2rem] border border-slate-200 bg-slate-50">
                            <Loader2 className="h-9 w-9 animate-spin text-[#14B8A6]" />
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
                            {featuredInternships.map((post) => (
                                <article
                                    key={post._id}
                                    className="group flex h-full flex-col overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-[0_16px_40px_rgba(15,23,42,0.08)] transition-all duration-300 hover:-translate-y-1 hover:border-teal-200 hover:shadow-[0_24px_55px_rgba(15,23,42,0.14)]"
                                >
                                    <div className="relative h-44 overflow-hidden bg-slate-100">
                                        <img
                                            src={resolveInternshipImage(post)}
                                            alt={post.title || 'Internship'}
                                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                                            onError={(event) => {
                                                event.currentTarget.src = FALLBACK_IMAGE;
                                            }}
                                        />
                                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-slate-950/10 to-transparent" />
                                        <span className="absolute left-4 top-4 rounded-full border border-white/20 bg-white/15 px-3 py-1 text-[10px] font-black uppercase tracking-[0.18em] text-white backdrop-blur-md">
                                            {post.type || 'Internship'}
                                        </span>
                                    </div>

                                    <div className="flex flex-1 flex-col p-6">
                                        <h3 className="text-[2rem] font-black leading-tight tracking-tight text-slate-900">
                                            {post.title || 'Untitled Internship'}
                                        </h3>
                                        <p className="mt-2 text-sm font-bold uppercase tracking-[0.12em] text-teal-700">
                                            {resolveCompany(post)}
                                        </p>

                                        <div className="mt-5 space-y-3 text-sm font-medium text-slate-600">
                                            <div className="flex items-center gap-3">
                                                <Wallet className="h-4 w-4 text-teal-600" />
                                                <span>{resolveStipend(post)}</span>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <MapPin className="h-4 w-4 text-teal-600" />
                                                <span>{post.location || 'Location not specified'}</span>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <Briefcase className="h-4 w-4 text-teal-600" />
                                                <span>{post.category || post.sector || 'Internship Opportunity'}</span>
                                            </div>
                                        </div>

                                        <p className="mt-5 line-clamp-3 text-sm leading-7 text-slate-600">
                                            {resolveShortDescription(post)}
                                        </p>

                                        <div className="mt-6 pt-5">
                                            <Link
                                                to={`/internships/${post._id}`}
                                                className="inline-flex w-full items-center justify-center rounded-2xl bg-[#0F172A] px-5 py-3 text-sm font-black uppercase tracking-[0.16em] text-white transition-all hover:bg-[#14B8A6] hover:text-slate-900"
                                            >
                                                View More Details
                                            </Link>
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <p className="text-xs font-black uppercase tracking-[0.28em] text-teal-600">Platform Flow</p>
                <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-900">How Skill Nest helps</h2>

                <div className="mt-8 space-y-4">
                    {flowSteps.map((step, index) => (
                        <div key={step} className="flex items-center gap-4 rounded-[1.5rem] border border-slate-200 bg-slate-50 px-4 py-4 sm:px-5">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-slate-900 text-sm font-black text-white">
                                {index + 1}
                            </div>
                            <p className="text-sm font-medium leading-6 text-slate-700 sm:text-base">{step}</p>
                        </div>
                    ))}
                </div>

                <div className="mt-6 rounded-[1.5rem] bg-[linear-gradient(135deg,#ecfeff_0%,#f8fafc_100%)] p-5 sm:p-6">
                    <p className="text-xs font-black uppercase tracking-[0.28em] text-slate-500">Ready Now</p>
                    <p className="mt-2 text-lg font-black tracking-tight text-slate-900">
                        Sign in or register to unlock the full student workflow.
                    </p>
                </div>
            </section>

            <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="text-xs font-black uppercase tracking-[0.28em] text-teal-600">Platform Feedback</p>
                        <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-900">What users say</h2>
                        <p className="mt-2 max-w-2xl text-sm font-medium leading-6 text-slate-500">
                            Feedback from interns, supervisors, and HR users about the Skill Nest web experience.
                        </p>
                    </div>
                    <Link
                        to="/feedback"
                        className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 px-5 py-3 text-sm font-black uppercase tracking-[0.16em] text-slate-700 transition hover:border-teal-300 hover:text-teal-700"
                    >
                        View Feedback
                    </Link>
                </div>

                <div className="mt-8">
                    {loadingReviews ? (
                        <div className="flex min-h-[220px] items-center justify-center rounded-[2rem] border border-slate-200 bg-slate-50">
                            <Loader2 className="h-9 w-9 animate-spin text-[#14B8A6]" />
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                            {reviews.map((review) => (
                                <article
                                    key={review._id}
                                    className="rounded-[1.75rem] border border-slate-200 bg-slate-50 p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-teal-200 hover:bg-white sm:p-6"
                                >
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex items-center gap-4">
                                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#0F172A] text-sm font-black text-white">
                                                {getAvatarLabel(review.name)}
                                            </div>
                                            <div>
                                                <h3 className="text-sm font-black uppercase tracking-[0.12em] text-slate-900">
                                                    {review.name}
                                                </h3>
                                                <p className="mt-1 text-xs font-bold uppercase tracking-[0.16em] text-teal-700">
                                                    {review.role || 'User'}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-1 text-amber-400">
                                            {Array.from({ length: 5 }).map((_, index) => (
                                                <Star
                                                    key={`${review._id}-${index}`}
                                                    className={`h-4 w-4 ${index < Number(review.rating || 0) ? 'fill-current' : ''}`}
                                                />
                                            ))}
                                        </div>
                                    </div>

                                    <p className="mt-5 text-sm leading-7 text-slate-600">
                                        "{review.content}"
                                    </p>
                                </article>
                            ))}
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
};

export default HomePage;
