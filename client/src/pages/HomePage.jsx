import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BadgeCheck, Briefcase, FileText, Loader2, MapPin, MessagesSquare, Sparkles, Star, Wallet } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getFeedback, getInternships } from '../services/api';
import heroVideo from '../assets/Video_Generation_Successful.mp4';
import { DEFAULT_INTERNSHIP_IMAGE } from '../utils/internshipCatalog';

const publicHighlights = [
    {
        icon: 'domain',
        title: 'Trusted Internships',
        description: 'Browse internship posts from trusted companies and teams.',
    },
    {
        icon: 'school',
        title: 'Skill Growth',
        description: 'Build your profile, track your progress, and get ready to apply.',
    },
    {
        icon: 'groups',
        title: 'Supervisor Support',
        description: 'Stay connected with supervisors, reviews, and feedback.',
    },
];

const flowSteps = [
    {
        title: 'Find the right internship match',
        description: 'Discover internship opportunities and review requirements clearly before you apply.',
        Icon: Briefcase,
    },
    {
        title: 'Build a strong student profile',
        description: 'Improve your profile with assessments, blogs, and CV updates.',
        Icon: FileText,
    },
    {
        title: 'Stay on track with support',
        description: 'Keep in touch with supervisors and feedback as you move forward.',
        Icon: MessagesSquare,
    },
];

const resolveInternshipImage = (post) =>
    post.image || post.thumbnail || post.logo || post.companyLogo || DEFAULT_INTERNSHIP_IMAGE;

const resolveStipend = (post) =>
    post.stipend || post.salary || post.salaryRange || post.compensation || 'Stipend not specified';

const resolveCompany = (post) => post.companyName || post.company || post.organization || 'Company not specified';

const resolveShortDescription = (post) =>
    post.shortDescription || post.description || 'Open this internship to see the full details and requirements.';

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
    content: feedback.content || feedback.review || feedback.message || '',
    userAvatar: feedback.userAvatar || '',
});

const HomePage = () => {
    const { user } = useAuth();
    const isIntern = user?.role?.toLowerCase() === 'intern';

    const [featuredInternships, setFeaturedInternships] = useState([]);
    const [reviews, setReviews] = useState([]);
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
                    setFeaturedInternships([]);
                }
            } catch (error) {
                setFeaturedInternships([]);
            } finally {
                setLoadingInternships(false);
            }
        };

        const fetchReviews = async () => {
            setLoadingReviews(true);
            try {
                const { data } = await getFeedback();
                if (Array.isArray(data) && data.length > 0) {
                    setReviews(data.slice(0, 3).map(normalizeFeedback).filter((item) => item.content));
                } else {
                    setReviews([]);
                }
            } catch (error) {
                setReviews([]);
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
                                ? 'Open your internship tools, track your progress, and move easily between applications, assessments, and support.'
                                : 'Find internships, build your profile, and move from searching to applying more easily.'}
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
                        <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-900">Featured internships</h2>
                        <p className="mt-2 max-w-2xl text-sm font-medium leading-6 text-slate-500">
                            Start with a small set of internship posts from different fields.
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
                    ) : featuredInternships.length === 0 ? (
                        <div className="flex min-h-[260px] flex-col items-center justify-center rounded-[2rem] border border-dashed border-slate-200 bg-slate-50 px-6 text-center">
                            <div className="flex h-16 w-16 items-center justify-center rounded-[1.5rem] bg-white text-slate-400 shadow-sm">
                                <Briefcase className="h-7 w-7" />
                            </div>
                            <h3 className="mt-5 text-2xl font-black tracking-tight text-slate-900">No internships yet</h3>
                            <p className="mt-3 max-w-xl text-sm font-medium leading-6 text-slate-500">
                                Internship posts will appear here after HR adds them.
                            </p>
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
                                                event.currentTarget.src = DEFAULT_INTERNSHIP_IMAGE;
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
                                                View Details
                                            </Link>
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </div>
            </section>

            <section className="overflow-hidden rounded-[2rem] border border-slate-200 bg-[radial-gradient(circle_at_top_left,_rgba(20,184,166,0.14),_transparent_32%),linear-gradient(180deg,#ffffff_0%,#f8fafc_100%)] p-6 shadow-sm sm:p-8">
                <div className="grid gap-8 xl:grid-cols-[1.05fr_1.25fr] xl:items-start">
                    <div className="relative overflow-hidden rounded-[1.8rem] border border-slate-200/80 bg-[#0f172a] p-6 text-white shadow-[0_24px_80px_-40px_rgba(15,23,42,0.9)] sm:p-7">
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(45,212,191,0.35),_transparent_34%),radial-gradient(circle_at_bottom_left,_rgba(56,189,248,0.22),_transparent_38%)]" />
                        <div className="relative">
                            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-black uppercase tracking-[0.26em] text-teal-200">
                                <Sparkles className="h-3.5 w-3.5" />
                                How It Works
                            </div>
                            <h2 className="mt-5 text-3xl font-black tracking-tight sm:text-[2.35rem]">
                                How Skill Nest helps students
                            </h2>
                            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
                                From finding internships to getting support, each step is kept simple and clear.
                            </p>

                            <div className="mt-8 grid grid-cols-3 gap-3">
                                <div className="rounded-[1.35rem] border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
                                    <p className="text-2xl font-black text-white">01</p>
                                    <p className="mt-1 text-xs font-bold uppercase tracking-[0.16em] text-slate-300">Search</p>
                                </div>
                                <div className="rounded-[1.35rem] border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
                                    <p className="text-2xl font-black text-white">02</p>
                                    <p className="mt-1 text-xs font-bold uppercase tracking-[0.16em] text-slate-300">Build</p>
                                </div>
                                <div className="rounded-[1.35rem] border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
                                    <p className="text-2xl font-black text-white">03</p>
                                    <p className="mt-1 text-xs font-bold uppercase tracking-[0.16em] text-slate-300">Grow</p>
                                </div>
                            </div>

                            <div className="mt-8 rounded-[1.5rem] border border-teal-300/20 bg-white/10 p-5 backdrop-blur-sm">
                                <p className="text-xs font-black uppercase tracking-[0.28em] text-teal-200">Get Started</p>
                                <p className="mt-2 text-lg font-black tracking-tight text-white">
                                    Sign in or create an account to use all student tools.
                                </p>
                                <div className="mt-4 inline-flex items-center gap-2 text-sm font-black uppercase tracking-[0.14em] text-teal-200">
                                    Start exploring
                                    <ArrowRight className="h-4 w-4" />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="grid gap-4">
                        {flowSteps.map((step, index) => {
                            const Icon = step.Icon;

                            return (
                                <article
                                    key={step.title}
                                    className="group relative overflow-hidden rounded-[1.7rem] border border-slate-200 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-teal-200 hover:shadow-[0_24px_60px_-35px_rgba(15,23,42,0.35)] sm:p-6"
                                >
                                    <div className="absolute inset-x-0 top-0 h-1 bg-[linear-gradient(90deg,#14b8a6_0%,#38bdf8_100%)] opacity-80" />
                                    <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                                        <div className="flex items-start gap-4">
                                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[1.25rem] bg-[linear-gradient(135deg,#ccfbf1_0%,#e0f2fe_100%)] text-slate-900 shadow-inner">
                                                <Icon className="h-6 w-6" />
                                            </div>
                                            <div>
                                                <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-[11px] font-black uppercase tracking-[0.18em] text-slate-500">
                                                    Step {index + 1}
                                                </div>
                                                <h3 className="mt-3 text-xl font-black tracking-tight text-slate-900">
                                                    {step.title}
                                                </h3>
                                                <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600 sm:text-[15px]">
                                                    {step.description}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="inline-flex items-center gap-2 self-start rounded-full border border-teal-100 bg-teal-50 px-3 py-1 text-[11px] font-black uppercase tracking-[0.16em] text-teal-700">
                                            <BadgeCheck className="h-3.5 w-3.5" />
                                            Easy Step
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                </div>
            </section>

            <section className="overflow-hidden rounded-[2rem] border border-slate-200 bg-[radial-gradient(circle_at_top_right,_rgba(20,184,166,0.12),_transparent_28%),linear-gradient(180deg,#ffffff_0%,#f8fafc_100%)] p-6 shadow-sm sm:p-8">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="text-xs font-black uppercase tracking-[0.28em] text-teal-600">Platform Feedback</p>
                        <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-900">What users say</h2>
                        <p className="mt-2 max-w-2xl text-sm font-medium leading-6 text-slate-500">
                            Feedback from interns, supervisors, and HR users.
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
                    ) : reviews.length === 0 ? (
                        <div className="flex min-h-[220px] flex-col items-center justify-center rounded-[2rem] border border-dashed border-slate-200 bg-slate-50 px-6 text-center">
                            <div className="flex h-16 w-16 items-center justify-center rounded-[1.5rem] bg-white text-slate-400 shadow-sm">
                                <Star className="h-7 w-7" />
                            </div>
                            <h3 className="mt-5 text-2xl font-black tracking-tight text-slate-900">No feedback yet</h3>
                            <p className="mt-3 max-w-xl text-sm font-medium leading-6 text-slate-500">
                                Feedback from users will appear here.
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                            {reviews.map((review) => (
                                <article
                                    key={review._id}
                                    className="group relative overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-teal-200 hover:shadow-[0_24px_60px_-35px_rgba(15,23,42,0.35)] sm:p-6"
                                >
                                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(20,184,166,0.10),_transparent_30%)] opacity-80" />
                                    <div className="absolute right-5 top-5 text-6xl font-black leading-none text-slate-100 transition group-hover:text-teal-50">
                                        "
                                    </div>
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="relative z-10 flex items-center gap-4">
                                            {review.userAvatar ? (
                                                <img
                                                    src={review.userAvatar}
                                                    alt={review.name}
                                                    className="h-12 w-12 rounded-full object-cover shadow-lg shadow-slate-900/10"
                                                />
                                            ) : (
                                                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#0F172A] text-sm font-black text-white shadow-lg shadow-slate-900/10">
                                                    {getAvatarLabel(review.name)}
                                                </div>
                                            )}
                                            <div>
                                                <h3 className="text-sm font-black uppercase tracking-[0.12em] text-slate-900">
                                                    {review.name}
                                                </h3>
                                                <p className="mt-1 text-xs font-bold uppercase tracking-[0.16em] text-teal-700">
                                                    {review.role || 'User'}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="relative z-10 flex items-center gap-1 text-amber-400">
                                            {Array.from({ length: 5 }).map((_, index) => (
                                                <Star
                                                    key={`${review._id}-${index}`}
                                                    className={`h-4 w-4 ${index < Number(review.rating || 0) ? 'fill-current' : ''}`}
                                                />
                                            ))}
                                        </div>
                                    </div>

                                    <p className="relative z-10 mt-5 text-sm leading-7 text-slate-600">
                                        "{review.content}"
                                    </p>

                                    <div className="relative z-10 mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
                                        <span className="text-xs font-black uppercase tracking-[0.16em] text-slate-400">
                                            Real user feedback
                                        </span>
                                        <div className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-[0.14em] text-teal-700">
                                            Experience
                                            <ArrowRight className="h-3.5 w-3.5" />
                                        </div>
                                    </div>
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
