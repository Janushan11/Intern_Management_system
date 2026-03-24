import React from 'react';

export default function InternDiaryPage() {
    return (
        <section className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm">
            <p className="text-xs font-black uppercase tracking-[0.28em] text-teal-600">Intern Diary</p>
            <h1 className="mt-3 text-4xl font-black tracking-tight text-slate-900">Protected diary workspace for interns.</h1>
            <p className="mt-5 max-w-3xl text-sm font-medium leading-7 text-slate-600">
                Major role-based route protection is applied here so only signed-in intern accounts can access internship diary management.
            </p>
        </section>
    );
}
