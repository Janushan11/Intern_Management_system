import React from 'react';

const metrics = [
    { label: 'Assigned Interns', value: '04', tone: 'bg-blue-50 text-blue-700' },
    { label: 'Pending Reviews', value: '07', tone: 'bg-amber-50 text-amber-700' },
    { label: 'Completed Check-ins', value: '12', tone: 'bg-emerald-50 text-emerald-700' },
];

export default function SupervisorDashboard() {
    return (
        <div className="space-y-8">
            <section className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm">
                <p className="text-xs font-black uppercase tracking-[0.28em] text-teal-600">Supervisor Access</p>
                <h1 className="mt-3 text-4xl font-black tracking-tight text-slate-900">Guide intern progress without stepping into admin space.</h1>
                <p className="mt-4 max-w-3xl text-sm font-medium leading-7 text-slate-600">
                    This dashboard is protected for supervisor accounts only. It keeps mentoring, review, and progress monitoring separate from HR and admin responsibilities.
                </p>
            </section>

            <section className="grid gap-5 md:grid-cols-3">
                {metrics.map((metric) => (
                    <div key={metric.label} className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm">
                        <div className={`inline-flex rounded-2xl px-4 py-2 text-[11px] font-black uppercase tracking-[0.22em] ${metric.tone}`}>
                            {metric.label}
                        </div>
                        <p className="mt-5 text-4xl font-black tracking-tight text-slate-900">{metric.value}</p>
                    </div>
                ))}
            </section>
        </div>
    );
}
