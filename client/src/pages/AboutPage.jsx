import React from 'react';
import { Link } from 'react-router-dom';
import {
    Briefcase,
    Building2,
    ChartNoAxesCombined,
    FileText,
    GraduationCap,
    MessageSquare,
    NotebookPen,
    Sparkles,
    Star,
    Target,
    Users,
    UserRoundCheck,
} from 'lucide-react';
import heroVideo from '../assets/Animated_Interview_GIF_Ready.mp4';

const offerings = [
    {
        title: 'Internship Listings',
        description: 'Browse and discover internship opportunities from trusted organizations across multiple fields.',
        icon: Briefcase,
    },
    {
        title: 'Skill Management',
        description: 'Track growth areas, improve readiness, and build a stronger profile before applying.',
        icon: ChartNoAxesCombined,
    },
    {
        title: 'CV Builder',
        description: 'Create polished internship-ready CVs with structured content and better presentation.',
        icon: FileText,
    },
    {
        title: 'Internship Diary',
        description: 'Maintain progress notes, daily records, and reflective updates during your internship journey.',
        icon: NotebookPen,
    },
    {
        title: 'Feedback System',
        description: 'Share experiences, collect insights, and improve communication between all platform users.',
        icon: MessageSquare,
    },
    {
        title: 'Blog System',
        description: 'Publish ideas, learning experiences, and internship stories in a collaborative platform space.',
        icon: Sparkles,
    },
    {
        title: 'Supervisor Support',
        description: 'Coordinate with supervisors, track mentoring, and maintain structured guidance throughout placements.',
        icon: UserRoundCheck,
    },
    {
        title: 'Company Internship Posting',
        description: 'Enable HR and job givers to post opportunities and connect with suitable intern candidates.',
        icon: Building2,
    },
];

const journeySteps = [
    {
        step: '01',
        title: 'Register / Login',
        description: 'Students, supervisors, and job givers enter the platform with role-based access and guided navigation.',
    },
    {
        step: '02',
        title: 'Explore or Post Internships',
        description: 'Interns browse opportunities while HR and companies publish structured internship openings.',
    },
    {
        step: '03',
        title: 'Apply and Connect',
        description: 'Users apply, build their profile, and stay connected with supervisors and platform support channels.',
    },
    {
        step: '04',
        title: 'Track Progress and Feedback',
        description: 'Diary updates, skill growth, blogs, and feedback help monitor learning and improve internship outcomes.',
    },
];

const stats = [
    { value: '500+', label: 'Internship Listings' },
    { value: '200+', label: 'Interns' },
    { value: '50+', label: 'Companies' },
    { value: '100+', label: 'Feedback Entries' },
];

const reasons = [
    {
        title: 'Clear Role-Based Experience',
        description: 'Each user sees the right tools and dashboards for their own internship journey.',
        icon: Users,
    },
    {
        title: 'Built for Student Growth',
        description: 'From assessments to CV building, the platform focuses on employability and readiness.',
        icon: GraduationCap,
    },
    {
        title: 'Stronger Communication',
        description: 'Interns, supervisors, and companies stay aligned with feedback and structured follow-up.',
        icon: MessageSquare,
    },
];

const testimonials = [
    {
        name: 'Nethmi Perera',
        role: 'Intern',
        review: 'Skill Nest helped me move from searching internships to building my CV and managing progress in one place.',
    },
    {
        name: 'Kasun Silva',
        role: 'Supervisor',
        review: 'It gives supervisors a cleaner way to support interns and monitor progress without scattered communication.',
    },
    {
        name: 'Amanda Fernando',
        role: 'HR / Job Giver',
        review: 'The platform makes internship posting and student engagement feel much more structured and professional.',
    },
];

const getInitials = (name = 'User') =>
    name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join('') || 'U';

export default function AboutPage() {
    return (
        <div className="space-y-8">
            <section className="relative overflow-hidden rounded-[2rem] border border-slate-200 bg-[#0F172A] text-white shadow-[0_24px_80px_rgba(15,23,42,0.18)]">
                <video
                    className="absolute inset-0 h-full w-full object-cover"
                    src={heroVideo}
                    autoPlay
                    loop
                    muted
                    playsInline
                />
                <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(15,23,42,0.88)_0%,rgba(18,48,74,0.76)_52%,rgba(20,184,166,0.62)_100%)]" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_22%,rgba(56,189,248,0.12),transparent_26%),radial-gradient(circle_at_82%_22%,rgba(45,212,191,0.18),transparent_24%)]" />

                <div className="relative grid gap-10 px-8 py-12 sm:px-10 lg:grid-cols-[1.2fr_0.8fr] lg:px-14 lg:py-16">
                    <div className="max-w-3xl">
                        <p className="text-xs font-black uppercase tracking-[0.32em] text-teal-300">About Skill Nest</p>
                        <h1 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl">
                            About Skill Nest
                        </h1>
                        <p className="mt-5 text-sm font-medium leading-7 text-slate-200 sm:text-base">
                            Skill Nest is an internship management platform connecting interns, supervisors, and companies through one modern workflow for discovery, growth, collaboration, and progress tracking.
                        </p>

                        <div className="mt-8 flex flex-wrap gap-3">
                            <Link
                                to="/internships"
                                className="inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-black uppercase tracking-[0.16em] text-slate-900 transition hover:bg-teal-300"
                            >
                                <Briefcase className="h-4 w-4" />
                                Explore Internships
                            </Link>
                            <Link
                                to="/register"
                                className="inline-flex items-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-black uppercase tracking-[0.16em] text-white transition hover:bg-white/15"
                            >
                                <Sparkles className="h-4 w-4" />
                                Get Started
                            </Link>
                        </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
                        {[
                            {
                                icon: Target,
                                title: 'Focused Workflow',
                                description: 'A cleaner student-to-company internship journey.',
                            },
                            {
                                icon: UserRoundCheck,
                                title: 'Supervisor Link',
                                description: 'Mentoring and guidance built into the platform.',
                            },
                            {
                                icon: Building2,
                                title: 'Company Ready',
                                description: 'Better internship posting and engagement flow.',
                            },
                        ].map((item) => (
                            <div
                                key={item.title}
                                className="rounded-[1.75rem] border border-white/10 bg-white/10 p-5 backdrop-blur-md shadow-[0_18px_40px_rgba(15,23,42,0.16)]"
                            >
                                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/10 text-teal-200">
                                    <item.icon className="h-5 w-5" />
                                </div>
                                <h2 className="mt-4 text-base font-black uppercase tracking-wide">{item.title}</h2>
                                <p className="mt-2 text-sm leading-6 text-slate-200/85">{item.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="grid gap-6 rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:grid-cols-[0.95fr_1.05fr]">
                <div className="relative overflow-hidden rounded-[1.75rem] bg-slate-100 min-h-[320px]">
                    <img
                        src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=80"
                        alt="Students collaborating"
                        className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-slate-950/10 to-transparent" />
                </div>

                <div className="flex flex-col justify-center">
                    <p className="text-xs font-black uppercase tracking-[0.28em] text-teal-600">Who We Are</p>
                    <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-900">A platform designed around the real internship journey</h2>
                    <p className="mt-5 text-sm font-medium leading-7 text-slate-600">
                        Skill Nest helps students discover internships, apply with confidence, manage skills, create better CVs, maintain internship diaries, and stay connected with supervisors and companies through one structured experience.
                    </p>
                    <p className="mt-4 text-sm font-medium leading-7 text-slate-600">
                        Instead of scattered tools and disconnected communication, Skill Nest brings internship discovery, preparation, feedback, and growth into one modern internship management workspace.
                    </p>
                </div>
            </section>

            <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <p className="text-xs font-black uppercase tracking-[0.28em] text-teal-600">Our Mission</p>
                <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-900">Simplify internships and strengthen student growth</h2>
                <p className="mt-5 max-w-4xl text-sm font-medium leading-7 text-slate-600">
                    Our mission is to simplify internship workflows, improve communication between interns, supervisors, and companies, and support student career growth through tools that are practical, role-aware, and easy to use.
                </p>
                <div className="mt-6 rounded-[1.5rem] bg-[linear-gradient(135deg,#ecfeff_0%,#f8fafc_100%)] p-5">
                    <p className="text-sm font-semibold leading-7 text-slate-700">
                        Skill Nest is built to reduce friction from discovery to progress tracking so students can focus more on learning, readiness, and real-world experience.
                    </p>
                </div>
            </section>

            <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <p className="text-xs font-black uppercase tracking-[0.28em] text-teal-600">What We Offer</p>
                <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-900">Platform features that support the full internship lifecycle</h2>

                <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
                    {offerings.map((item) => (
                        <article
                            key={item.title}
                            className="rounded-[1.75rem] border border-slate-200 bg-slate-50 p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-teal-200 hover:bg-white"
                        >
                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0F172A] text-white">
                                <item.icon className="h-5 w-5" />
                            </div>
                            <h3 className="mt-4 text-lg font-black tracking-tight text-slate-900">{item.title}</h3>
                            <p className="mt-3 text-sm leading-7 text-slate-600">{item.description}</p>
                        </article>
                    ))}
                </div>
            </section>

            <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <p className="text-xs font-black uppercase tracking-[0.28em] text-teal-600">How Skill Nest Works</p>
                <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-900">A simple path from access to progress</h2>

                <div className="mt-8 grid grid-cols-1 gap-5 xl:grid-cols-4">
                    {journeySteps.map((item) => (
                        <article
                            key={item.step}
                            className="rounded-[1.75rem] border border-slate-200 bg-slate-50 p-5 shadow-sm"
                        >
                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0F172A] text-sm font-black text-white">
                                {item.step}
                            </div>
                            <h3 className="mt-4 text-lg font-black tracking-tight text-slate-900">{item.title}</h3>
                            <p className="mt-3 text-sm leading-7 text-slate-600">{item.description}</p>
                        </article>
                    ))}
                </div>
            </section>

            <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <p className="text-xs font-black uppercase tracking-[0.28em] text-teal-600">Platform Highlights</p>
                <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-900">Skill Nest at a glance</h2>

                <div className="mt-8 grid grid-cols-2 gap-5 xl:grid-cols-4">
                    {stats.map((item) => (
                        <article
                            key={item.label}
                            className="rounded-[1.75rem] border border-slate-200 bg-slate-50 p-5 text-center shadow-sm"
                        >
                            <p className="text-4xl font-black tracking-tight text-slate-900">{item.value}</p>
                            <p className="mt-3 text-sm font-bold uppercase tracking-[0.12em] text-teal-700">{item.label}</p>
                        </article>
                    ))}
                </div>
            </section>

            <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <p className="text-xs font-black uppercase tracking-[0.28em] text-teal-600">Why Choose Skill Nest</p>
                <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-900">Why this platform stands out</h2>

                <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-3">
                    {reasons.map((item) => (
                        <article
                            key={item.title}
                            className="rounded-[1.75rem] border border-slate-200 bg-slate-50 p-5 shadow-sm"
                        >
                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
                                <item.icon className="h-5 w-5" />
                            </div>
                            <h3 className="mt-4 text-xl font-black tracking-tight text-slate-900">{item.title}</h3>
                            <p className="mt-3 text-sm leading-7 text-slate-600">{item.description}</p>
                        </article>
                    ))}
                </div>
            </section>

            <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <p className="text-xs font-black uppercase tracking-[0.28em] text-teal-600">Testimonials</p>
                <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-900">What users say about the platform</h2>

                <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-3">
                    {testimonials.map((item) => (
                        <article
                            key={item.name}
                            className="rounded-[1.75rem] border border-slate-200 bg-slate-50 p-5 shadow-sm"
                        >
                            <div className="flex items-center gap-4">
                                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#0F172A] text-sm font-black text-white">
                                    {getInitials(item.name)}
                                </div>
                                <div>
                                    <h3 className="text-sm font-black uppercase tracking-[0.12em] text-slate-900">{item.name}</h3>
                                    <p className="mt-1 text-xs font-bold uppercase tracking-[0.16em] text-teal-700">{item.role}</p>
                                </div>
                            </div>

                            <div className="mt-4 flex items-center gap-1 text-amber-400">
                                {Array.from({ length: 5 }).map((_, index) => (
                                    <Star key={`${item.name}-${index}`} className="h-4 w-4 fill-current" />
                                ))}
                            </div>

                            <p className="mt-4 text-sm leading-7 text-slate-600">"{item.review}"</p>
                        </article>
                    ))}
                </div>
            </section>

            <section className="overflow-hidden rounded-[2rem] border border-slate-200 bg-[linear-gradient(135deg,#0f172a_0%,#12324a_52%,#14b8a6_100%)] p-6 text-white shadow-[0_24px_80px_rgba(15,23,42,0.14)] sm:p-8">
                <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                    <div className="max-w-3xl">
                        <p className="text-xs font-black uppercase tracking-[0.28em] text-teal-200">Start Today</p>
                        <h2 className="mt-2 text-3xl font-black tracking-tight">Start your internship journey with Skill Nest today</h2>
                        <p className="mt-4 text-sm font-medium leading-7 text-slate-200">
                            Explore opportunities, build your profile, connect with mentors, and move through a more organized internship experience.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-3">
                        <Link
                            to="/register"
                            className="inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-black uppercase tracking-[0.16em] text-slate-900 transition hover:bg-teal-300"
                        >
                            Register Now
                        </Link>
                        <Link
                            to="/internships"
                            className="inline-flex items-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-black uppercase tracking-[0.16em] text-white transition hover:bg-white/15"
                        >
                            Browse Internships
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
}
