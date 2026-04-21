import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Loader2 } from 'lucide-react';
import { getMyApplications } from '../services/api';
import { notifyError } from '../utils/toast';

const cards = [
    { to: '/internships', title: 'Apply for Internships', icon: 'work', description: 'Review open roles and send applications from your intern workspace.' },
    { to: '/skill-assessment', title: 'Skill Management', icon: 'psychology', description: 'Track your skill readiness and complete assessment modules.' },
    { to: '/cv-builder', title: 'CV Builder', icon: 'description', description: 'Build and refine a polished CV before your next application.' },
    { to: '/daily-diary', title: 'Internship Diary', icon: 'menu_book', description: 'Capture progress notes, reflections, and milestone updates.' },
];

const statusTone = (status) => {
    switch (String(status || '').toLowerCase()) {
        case 'accepted':
        case 'hired':
            return 'bg-emerald-50 text-emerald-700';
        case 'rejected':
            return 'bg-rose-50 text-rose-700';
        case 'reviewing':
            return 'bg-cyan-50 text-cyan-700';
        default:
            return 'bg-amber-50 text-amber-700';
    }
};

export default function InternDashboard() {
    const [applications, setApplications] = useState([]);
    const [loadingApplications, setLoadingApplications] = useState(true);

    useEffect(() => {
        const loadApplications = async () => {
            try {
                const { data } = await getMyApplications();
                setApplications(Array.isArray(data) ? data : []);
            } catch (error) {
                notifyError('Unable to load your application history right now.', 'Applications unavailable');
            } finally {
                setLoadingApplications(false);
            }
        };

        loadApplications();
    }, []);

    const highlights = useMemo(
        () => ({
            total: applications.length,
            active: applications.filter((application) => ['pending', 'reviewing'].includes(application.status)).length,
            decisions: applications.filter((application) => ['accepted', 'hired', 'rejected'].includes(application.status)).length,
        }),
        [applications],
    );

    return (
        <div className="space-y-8">
            <section className="rounded-[2rem] border border-slate-200 bg-[linear-gradient(135deg,#0f172a_0%,#12324a_60%,#14b8a6_100%)] p-8 text-white shadow-[0_24px_80px_rgba(15,23,42,0.18)]">
                <p className="text-xs font-black uppercase tracking-[0.35em] text-teal-200">Intern Dashboard</p>
                <h1 className="mt-4 text-4xl font-black tracking-tight">Your internship tools are unlocked.</h1>
                <p className="mt-4 max-w-2xl text-sm font-medium leading-7 text-slate-200">
                    This workspace is reserved for signed-in interns. From here you can apply to internships, manage skills, build your CV, review application responses, and continue your diary flow.
                </p>
            </section>

            <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
                {cards.map((card) => (
                    <Link
                        key={card.to}
                        to={card.to}
                        className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:border-teal-200 hover:shadow-lg"
                    >
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
                            <span className="material-symbols-outlined text-[24px]">{card.icon}</span>
                        </div>
                        <h2 className="mt-5 text-xl font-black tracking-tight text-slate-900">{card.title}</h2>
                        <p className="mt-3 text-sm font-medium leading-6 text-slate-600">{card.description}</p>
                    </Link>
                ))}
            </section>

            <section className="grid gap-5 md:grid-cols-3">
                {[
                    { label: 'Applications Sent', value: highlights.total, tone: 'bg-cyan-50 text-cyan-700' },
                    { label: 'Awaiting Review', value: highlights.active, tone: 'bg-amber-50 text-amber-700' },
                    { label: 'Decisions Received', value: highlights.decisions, tone: 'bg-emerald-50 text-emerald-700' },
                ].map((item) => (
                    <div key={item.label} className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm">
                        <div className={`inline-flex rounded-2xl px-4 py-2 text-[11px] font-black uppercase tracking-[0.22em] ${item.tone}`}>
                            {item.label}
                        </div>
                        <p className="mt-5 text-4xl font-black tracking-tight text-slate-900">{item.value}</p>
                    </div>
                ))}
            </section>

            <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <p className="text-xs font-black uppercase tracking-[0.28em] text-teal-600">Application Status</p>
                <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-900">Review your hiring updates and HR responses</h2>

                <div className="mt-6 space-y-4">
                    {loadingApplications ? (
                        <div className="flex items-center justify-center py-10">
                            <Loader2 className="h-8 w-8 animate-spin text-[#14B8A6]" />
                        </div>
                    ) : applications.length === 0 ? (
                        <div className="rounded-[1.5rem] border border-dashed border-slate-200 bg-slate-50 px-5 py-8 text-center text-sm font-medium text-slate-500">
                            You have not applied to any internships yet.
                        </div>
                    ) : (
                        applications.map((application) => (
                            <article key={application._id} className="rounded-[1.5rem] border border-slate-200 bg-slate-50 p-5">
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                    <div>
                                        <h3 className="text-xl font-black tracking-tight text-slate-900">
                                            {application.jobTitle || application.internshipTitle || application.internshipId?.title || 'Internship'}
                                        </h3>
                                        <p className="mt-2 text-sm font-bold uppercase tracking-[0.12em] text-teal-700">
                                            {application.companyName || application.internshipId?.companyName || 'Skill Nest Internship'}
                                        </p>
                                    </div>
                                    <span className={`rounded-full px-3 py-2 text-[11px] font-black uppercase tracking-[0.16em] ${statusTone(application.status)}`}>
                                        {application.status}
                                    </span>
                                </div>

                                <div className="mt-4 grid gap-3 text-sm font-medium text-slate-600 sm:grid-cols-2">
                                    <p>Applied: {new Date(application.appliedAt || application.createdAt).toLocaleDateString()}</p>
                                    <p>Location: {application.internshipId?.location || 'Not specified'}</p>
                                </div>

                                {application.hrResponseMessage && (
                                    <div className="mt-5 rounded-[1.25rem] border border-slate-200 bg-white p-4">
                                        <p className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-400">HR Response</p>
                                        <p className="mt-3 text-sm leading-7 text-slate-600">{application.hrResponseMessage}</p>
                                        {application.offerLetterUrl && (
                                            <a href={application.offerLetterUrl} target="_blank" rel="noreferrer" className="mt-4 inline-flex items-center gap-2 text-sm font-black uppercase tracking-[0.12em] text-teal-700 hover:underline">
                                                <FileText className="h-4 w-4" />
                                                View Offer Letter
                                            </a>
                                        )}
                                    </div>
                                )}
                            </article>
                        ))
                    )}
                </div>
            </section>
        </div>
    );
}
