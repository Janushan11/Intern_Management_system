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
    ArrowRight,
    Loader2,
    CheckCircle2,
    Quote
} from 'lucide-react';
import heroVideo from '../assets/Animated_Interview_GIF_Ready.mp4';

const offerings = [
    {
        title: 'Internship Listings',
        description: 'Browse internship opportunities from trusted organizations in different fields.',
        icon: Briefcase,
    },
    {
        title: 'Skill Management',
        description: 'Track your growth, improve your skills, and build a better profile before you apply.',
        icon: ChartNoAxesCombined,
    },
    {
        title: 'CV Builder',
        description: 'Create clear CVs for internships with helpful sections and easy formatting.',
        icon: FileText,
    },
    {
        title: 'Internship Diary',
        description: 'Keep daily notes and progress updates during your internship.',
        icon: NotebookPen,
    },
    {
        title: 'Feedback System',
        description: 'Share your experience and help improve communication for everyone.',
        icon: MessageSquare,
    },
    {
        title: 'Blog System',
        description: 'Share ideas, lessons, and internship stories with others.',
        icon: Sparkles,
    },
    {
        title: 'Supervisor Support',
        description: 'Stay in touch with supervisors and get support during your internship.',
        icon: UserRoundCheck,
    },
    {
        title: 'Company Internship Posting',
        description: 'Let HR teams post internships and connect with the right students.',
        icon: Building2,
    },
];

const journeySteps = [
    {
        step: '01',
        title: 'Sign Up / Log In',
        description: 'Students, supervisors, and HR users join the platform and see the right tools for their role.',
    },
    {
        step: '02',
        title: 'Find or Post Internships',
        description: 'Students browse internships while HR teams post new openings.',
    },
    {
        step: '03',
        title: 'Apply and Connect',
        description: 'Users apply, build their profile, and stay connected with supervisors and support.',
    },
    {
        step: '04',
        title: 'Track Progress and Feedback',
        description: 'Diaries, skill updates, blogs, and feedback help users follow progress and improve.',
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
        <div className="space-y-12 bg-[#F8FAFC]">
            <section className="relative overflow-hidden rounded-[3rem] border border-slate-200 bg-[#0F172A] text-white shadow-[0_24px_80px_rgba(15,23,42,0.18)] mx-4 sm:mx-10 mt-8">
                <video
                    className="absolute inset-0 h-full w-full object-cover grayscale opacity-40"
                    src={heroVideo}
                    autoPlay
                    loop
                    muted
                    playsInline
                />
                <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(15,23,42,0.92)_0%,rgba(18,48,74,0.85)_52%,rgba(20,184,166,0.7)_100%)]" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_22%,rgba(56,189,248,0.15),transparent_30%),radial-gradient(circle_at_82%_22%,rgba(45,212,191,0.2),transparent_28%)]" />

                <div className="relative grid gap-12 px-8 py-16 sm:px-12 lg:grid-cols-[1.3fr_0.7fr] lg:px-20 lg:py-24 items-center">
                    <div className="max-w-3xl space-y-8">
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-teal-300 mb-4 opacity-80">About the Platform</p>
                            <h1 className="text-5xl sm:text-7xl font-black tracking-tighter leading-[0.9] font-manrope">
                                About <span className="text-teal-400">Skill Nest</span>
                            </h1>
                        </div>
                        <p className="max-w-2xl text-base font-medium leading-8 text-slate-200 opacity-90 border-l-2 border-teal-500/30 pl-6 italic">
                            Skill Nest is an internship management platform that helps students, supervisors, and HR teams work together in one place.
                        </p>

                        <div className="flex flex-wrap gap-4 pt-4">
                            <Link
                                to="/internships"
                                className="group inline-flex items-center gap-3 rounded-2xl bg-white px-8 py-4 text-[11px] font-black uppercase tracking-widest text-slate-900 transition-all hover:bg-teal-400 hover:shadow-lg hover:shadow-teal-400/20 active:scale-95"
                            >
                                <Briefcase className="h-4 w-4" />
                                View Internships
                            </Link>
                            <Link
                                to="/register"
                                className="inline-flex items-center gap-3 rounded-2xl border border-white/20 bg-white/5 px-8 py-4 text-[11px] font-black uppercase tracking-widest text-white transition-all hover:bg-white/10 hover:border-white/40 active:scale-95"
                            >
                                <Sparkles className="h-4 w-4" />
                                Create Account
                            </Link>
                        </div>
                    </div>

                    <div className="grid gap-5">
                        {[
                            { icon: Target, title: 'Easy Process', desc: 'Make the path from search to hiring easier.' },
                            { icon: UserRoundCheck, title: 'Supervisor Support', desc: 'Stay connected with supervisors during the process.' },
                            { icon: Building2, title: 'Company Ready', desc: 'A clear system for companies to manage internships.' },
                        ].map((item) => (
                            <div key={item.title} className="group rounded-[2rem] border border-white/10 bg-white/5 p-6 backdrop-blur-xl shadow-2xl transition-all hover:bg-white/10 hover:-translate-y-1">
                                <div className="flex items-center gap-5">
                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-teal-400/20 text-teal-300 group-hover:bg-teal-400 group-hover:text-slate-900 transition-colors">
                                        <item.icon className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <h2 className="text-xs font-black uppercase tracking-widest text-white">{item.title}</h2>
                                        <p className="mt-1 text-[11px] font-medium leading-relaxed text-slate-300 opacity-80">{item.desc}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="mx-auto w-full max-w-[min(100%,1680px)] space-y-24 px-6 pt-12 sm:px-10 xl:px-14 2xl:px-20">
                {/* Visual Section */}
                <div className="grid items-center gap-12 xl:grid-cols-[1.05fr_1fr] xl:gap-16 2xl:grid-cols-[1.1fr_0.9fr]">
                    <div className="relative group">
                        <div className="absolute -inset-4 bg-teal-500/10 rounded-[3rem] blur-2xl group-hover:bg-teal-500/20 transition-all duration-700" />
                        <div className="relative overflow-hidden rounded-[2.5rem] bg-slate-100 aspect-video shadow-2xl">
                            <img
                                src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=80"
                                alt="Students collaborating"
                                className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-110"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-transparent" />
                        </div>
                    </div>

                    <div className="space-y-6 xl:max-w-2xl">
                        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-teal-600 opacity-80">Why We Built It</p>
                        <h2 className="text-4xl font-black tracking-tight text-slate-900 leading-tight font-manrope">
                            A platform built for the <br/><span className="text-teal-600 underline decoration-teal-500/30 underline-offset-8">real internship journey.</span>
                        </h2>
                        <div className="max-w-2xl space-y-4 text-sm font-medium leading-8 text-slate-600 xl:text-[15px]">
                            <p>
                                Skill Nest helps students find internships, build their profile, and work with mentors in one clear system.
                            </p>
                            <p className="p-5 bg-white border border-slate-100 rounded-2xl shadow-sm italic text-slate-500 border-l-4 border-l-teal-500">
                                "Our goal is to reduce scattered communication by keeping CV building, diaries, and support in one place."
                            </p>
                        </div>
                    </div>
                </div>

                {/* Features Grid */}
                <div className="space-y-12">
                    <div className="space-y-4 text-center">
                        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-teal-600 opacity-80">Main Features</p>
                        <h2 className="text-4xl font-black tracking-tight text-slate-900 font-manrope uppercase">Tools You Can Use</h2>
                    </div>

                    <div className="grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-4 2xl:gap-10">
                        {offerings.map((item) => (
                            <article
                                key={item.title}
                                className="group relative overflow-hidden rounded-[2.5rem] border border-slate-200 bg-white p-8 shadow-[0_16px_40px_rgba(15,23,42,0.04)] transition-all duration-500 hover:-translate-y-2 hover:border-teal-200 hover:shadow-[0_24px_55px_rgba(15,23,42,0.1)] xl:min-h-[300px] 2xl:p-9"
                            >
                                <div className="absolute top-0 right-0 w-24 h-24 bg-slate-50 rounded-full blur-2xl -mr-12 -mt-12 group-hover:bg-teal-50 transition-colors" />
                                <div className="relative z-10 space-y-6">
                                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-900 text-white shadow-xl group-hover:bg-teal-500 group-hover:text-slate-900 transition-all duration-500 group-hover:rotate-12">
                                        <item.icon className="h-6 w-6" />
                                    </div>
                                    <div className="space-y-3">
                                        <h3 className="text-xl font-black tracking-tight text-slate-900 leading-none font-manrope">{item.title}</h3>
                                        <p className="text-xs font-medium leading-relaxed text-slate-500 group-hover:text-slate-600 transition-colors">{item.description}</p>
                                    </div>
                                    <div className="pt-2">
                                        <div className="h-1 w-8 bg-slate-100 rounded-full group-hover:w-full group-hover:bg-teal-500 transition-all duration-500" />
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                </div>
            </section>

            {/* Pipeline Section */}
            <section className="bg-slate-900 py-32 relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(20,184,166,0.1),transparent_70%)] opacity-50" />
                <div className="max-w-7xl mx-auto px-10 relative z-10">
                    <div className="flex flex-col lg:flex-row gap-16 items-center">
                        <div className="lg:w-1/3 text-white space-y-6">
                            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-teal-400">How It Works</p>
                            <h2 className="text-5xl font-black tracking-tighter leading-none font-manrope">How we <br/><span className="text-teal-400">support</span> progress.</h2>
                            <p className="text-sm font-medium leading-7 text-slate-400 opacity-80">
                                The platform follows a simple step-by-step flow so each part of the internship journey is easier to follow.
                            </p>
                        </div>
                        <div className="lg:w-2/3 grid grid-cols-1 sm:grid-cols-2 gap-6">
                            {journeySteps.map((item) => (
                                <article key={item.step} className="bg-white/5 border border-white/10 rounded-[2.5rem] p-8 backdrop-blur-md transition-all hover:bg-white/10 group">
                                    <div className="flex items-center justify-between mb-8">
                                        <div className="text-3xl font-black text-teal-500/30 group-hover:text-teal-400 transition-colors font-manrope">{item.step}</div>
                                        <div className="h-px grow mx-6 bg-white/5" />
                                        <div className="w-2 h-2 rounded-full bg-teal-500 animate-pulse" />
                                    </div>
                                    <h3 className="text-xl font-black tracking-tight text-white mb-3 font-manrope uppercase">{item.title}</h3>
                                    <p className="text-xs font-medium leading-relaxed text-slate-400 group-hover:text-slate-300 transition-colors">{item.description}</p>
                                </article>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Metrics & Reasoning */}
            <section className="px-6 sm:px-10 max-w-7xl mx-auto space-y-24 py-12">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
                    {stats.map((item) => (
                        <article key={item.label} className="bg-white border border-slate-200 rounded-[2rem] p-8 text-center shadow-sm group hover:border-teal-200 transition-all">
                            <p className="text-5xl font-black tracking-tighter text-slate-900 group-hover:text-teal-600 transition-colors font-manrope font-black">{item.value}</p>
                            <div className="h-0.5 w-8 bg-slate-100 mx-auto my-4 group-hover:w-12 group-hover:bg-teal-500 transition-all" />
                            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">{item.label}</p>
                        </article>
                    ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {reasons.map((item) => (
                        <article key={item.title} className="bg-white border border-slate-200 rounded-[2.5rem] p-10 shadow-sm relative group overflow-hidden">
                            <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-teal-50/50 rounded-full blur-2xl group-hover:bg-teal-50 transition-all" />
                            <div className="relative z-10 space-y-6 text-center lg:text-left">
                                <div className="flex h-16 w-16 items-center justify-center rounded-[1.5rem] bg-slate-50 text-slate-900 mx-auto lg:ml-0 group-hover:bg-[#0F172A] group-hover:text-white transition-all duration-500 group-hover:scale-110">
                                    <item.icon className="h-6 w-6" />
                                </div>
                                <h3 className="text-2xl font-black tracking-tight text-slate-900 leading-none font-manrope">{item.title}</h3>
                                <p className="text-sm font-medium leading-7 text-slate-600">{item.description}</p>
                            </div>
                        </article>
                    ))}
                </div>
            </section>

            {/* Testimonials */}
            <section className="px-6 sm:px-10 max-w-7xl mx-auto py-24">
                <div className="bg-white border border-slate-200 rounded-[3rem] p-10 sm:p-16 shadow-[0_32px_120px_rgba(15,23,42,0.06)] relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-12 text-slate-100 pointer-events-none">
                        <Quote size={120} />
                    </div>
                    
                    <div className="relative z-10 space-y-12">
                        <div className="space-y-4">
                            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-teal-600">User Feedback</p>
                            <h2 className="text-4xl font-black tracking-tight text-slate-900 font-manrope">What Users Say</h2>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                            {testimonials.map((item) => (
                                <article key={item.name} className="space-y-6 p-8 rounded-[2rem] bg-slate-50/50 border border-slate-100 hover:bg-white hover:shadow-xl transition-all duration-500">
                                    <div className="flex items-center gap-4">
                                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-slate-950 text-white shadow-xl text-[13px] font-black uppercase">
                                            {getInitials(item.name)}
                                        </div>
                                        <div>
                                            <h3 className="text-sm font-black uppercase tracking-[0.1em] text-slate-900">{item.name}</h3>
                                            <p className="mt-1 text-[9px] font-black uppercase tracking-widest text-teal-600 opacity-80">{item.role}</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-1 text-amber-400">
                                        {[...Array(5)].map((_, i) => <Star key={i} size={14} className="fill-current" />)}
                                    </div>
                                    <p className="text-sm font-medium leading-7 text-slate-600 italic">"{item.review}"</p>
                                </article>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer Call to Action */}
            <section className="px-6 sm:px-10 pb-24">
                <section className="overflow-hidden rounded-[3rem] border border-slate-200 bg-[#0F172A] p-12 text-white shadow-[0_24px_80px_rgba(15,23,42,0.14)] relative">
                    <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(15,23,42,1)_0%,rgba(18,48,74,0.9)_52%,rgba(20,184,166,0.8)_100%)] opacity-90" />
                    <div className="relative z-10 flex flex-col gap-10 lg:flex-row lg:items-center lg:justify-between">
                        <div className="max-w-2xl space-y-4">
                            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-teal-400">Join Skill Nest</p>
                            <h2 className="text-4xl font-black tracking-tight leading-none font-manrope">Start your internship <br/>journey today.</h2>
                            <p className="text-sm font-medium leading-7 text-slate-300 opacity-80">
                                Create your account to explore internships, use student tools, and connect with supervisors.
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-4">
                            <Link to="/register" className="group inline-flex items-center gap-3 rounded-2xl bg-teal-500 px-10 py-5 text-[11px] font-black uppercase tracking-widest text-slate-900 transition-all hover:bg-white active:scale-95 shadow-lg shadow-teal-500/20">
                                Create Account <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                            </Link>
                            <Link to="/internships" className="inline-flex items-center gap-3 rounded-2xl border border-white/20 bg-white/5 px-10 py-5 text-[11px] font-black uppercase tracking-widest text-white transition-all hover:bg-white/10 active:scale-95">
                                Browse Internships
                            </Link>
                        </div>
                    </div>
                </section>
            </section>
        </div>
    );
}
