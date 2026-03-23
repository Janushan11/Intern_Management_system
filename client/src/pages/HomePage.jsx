import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import heroVideo from '../assets/Video_Generation_Successful.mp4';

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

const internQuickLinks = [
    { to: '/internships', label: 'Explore Internships', icon: 'travel_explore' },
    { to: '/skill-assessment', label: 'Take Assessment', icon: 'quiz' },
    { to: '/cv-builder', label: 'Open CV Builder', icon: 'description' },
    { to: '/connect-supervisor', label: 'Connect Supervisor', icon: 'support_agent' },
];

const publicQuickLinks = [
    { to: '/internships', label: 'Browse Internships', icon: 'work' },
    { to: '/blogs', label: 'Read Blogs', icon: 'article' },
    { to: '/register', label: 'Create Account', icon: 'person_add' },
    { to: '/contact', label: 'Contact Us', icon: 'call' },
];

const HomePage = () => {
    const { user } = useAuth();
    const isIntern = user?.role?.toLowerCase() === 'intern';
    const quickLinks = isIntern ? internQuickLinks : publicQuickLinks;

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
                                to="/internships"
                                className="inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-black uppercase tracking-widest text-slate-900 transition-all hover:bg-teal-300"
                            >
                                <span className="material-symbols-outlined text-[18px]">rocket_launch</span>
                                {isIntern ? 'View Internships' : 'Start Exploring'}
                            </Link>
                            <Link
                                to={isIntern ? '/cv-builder' : '/register'}
                                className="inline-flex items-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-black uppercase tracking-widest text-white transition-all hover:bg-white/15"
                            >
                                <span className="material-symbols-outlined text-[18px]">
                                    {isIntern ? 'description' : 'person_add'}
                                </span>
                                {isIntern ? 'Build Your CV' : 'Create Account'}
                            </Link>
                        </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
                        {publicHighlights.map((item) => (
                            <div key={item.title} className="rounded-[1.75rem] border border-white/10 bg-white/10 p-5 backdrop-blur-md shadow-[0_18px_40px_rgba(15,23,42,0.16)] transition-all hover:-translate-y-1 hover:bg-white/14 hover:shadow-[0_24px_55px_rgba(15,23,42,0.24)]">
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

            <section className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
                <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                    <div className="flex items-center justify-between gap-4">
                        <div>
                            <p className="text-xs font-black uppercase tracking-[0.28em] text-teal-600">Quick Access</p>
                            <h2 className="mt-2 text-2xl font-black tracking-tight text-slate-900">Jump into the right next step</h2>
                        </div>
                        <div className="hidden rounded-2xl bg-teal-50 px-4 py-2 text-xs font-black uppercase tracking-[0.25em] text-teal-700 sm:block">
                            {isIntern ? 'Intern Mode' : 'Guest Mode'}
                        </div>
                    </div>

                    <div className="mt-6 grid gap-4 sm:grid-cols-2">
                        {quickLinks.map((item) => (
                            <Link
                                key={item.to}
                                to={item.to}
                                className="group rounded-[1.5rem] border border-slate-200 bg-slate-50 p-5 transition-all hover:-translate-y-0.5 hover:border-teal-200 hover:bg-teal-50/60"
                            >
                                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-slate-700 shadow-sm transition-all group-hover:text-teal-700">
                                    <span className="material-symbols-outlined text-[22px]">{item.icon}</span>
                                </div>
                                <p className="mt-4 text-base font-black uppercase tracking-wide text-slate-900">{item.label}</p>
                                <p className="mt-2 text-sm font-medium text-slate-600">Open this section from your main workspace.</p>
                            </Link>
                        ))}
                    </div>
                </div>

                <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                    <p className="text-xs font-black uppercase tracking-[0.28em] text-teal-600">Platform Flow</p>
                    <h2 className="mt-2 text-2xl font-black tracking-tight text-slate-900">How Skill Nest helps</h2>

                    <div className="mt-6 space-y-4">
                        {[
                            'Discover internship opportunities and review requirements clearly.',
                            'Build a stronger profile with assessments, blogs, and CV updates.',
                            'Coordinate with supervisors and feedback channels as your journey progresses.',
                        ].map((step, index) => (
                            <div key={step} className="flex gap-4 rounded-[1.5rem] border border-slate-200 bg-slate-50 px-4 py-4">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-slate-900 text-sm font-black text-white">
                                    {index + 1}
                                </div>
                                <p className="pt-1 text-sm font-medium leading-6 text-slate-700">{step}</p>
                            </div>
                        ))}
                    </div>

                    <div className="mt-6 rounded-[1.5rem] bg-[linear-gradient(135deg,#ecfeff_0%,#f8fafc_100%)] p-5">
                        <p className="text-xs font-black uppercase tracking-[0.28em] text-slate-500">Ready Now</p>
                        <p className="mt-2 text-lg font-black tracking-tight text-slate-900">
                            {isIntern ? 'Your tools are one click away from here.' : 'Sign in or register to unlock the full student workflow.'}
                        </p>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default HomePage;
