import { useMemo, useState } from 'react';
import {
    Briefcase,
    Building2,
    Clock3,
    Headset,
    Mail,
    MapPin,
    Phone,
    UserRoundCheck,
    Users,
} from 'lucide-react';
import { submitContactForm } from '../services/api';
import { notifyError, notifySuccess, notifyWarning } from '../utils/toast';

const contactInfo = [
    {
        title: 'Email Address',
        value: 'support@skillnest.com',
        icon: Mail,
    },
    {
        title: 'Phone Number',
        value: '+94 11 234 5678',
        icon: Phone,
    },
    {
        title: 'Office Location',
        value: 'Colombo, Sri Lanka',
        icon: MapPin,
    },
    {
        title: 'Working Hours',
        value: 'Monday to Friday, 9:00 AM to 5:00 PM',
        icon: Clock3,
    },
];

const supportCategories = [
    {
        title: 'Intern Support',
        description: 'Get help with internship browsing, applications, CV building, diary tracking, and student readiness tools.',
        icon: Users,
    },
    {
        title: 'Supervisor Support',
        description: 'Reach out for guidance related to supervision, intern coordination, and progress monitoring workflows.',
        icon: UserRoundCheck,
    },
    {
        title: 'HR / Company Support',
        description: 'Contact the team for internship posting, company onboarding, and role-specific hiring support questions.',
        icon: Building2,
    },
    {
        title: 'General Website Support',
        description: 'Use this channel for technical issues, account help, partnership requests, or general platform inquiries.',
        icon: Headset,
    },
];

const faqItems = [
    {
        question: 'How can I apply for an internship?',
        answer: 'Create or sign in to an intern account, browse internships, open the details page, and use the apply flow from the selected post.',
    },
    {
        question: 'How do I contact a supervisor?',
        answer: 'Intern users can use the supervisor support and connection features available after login to coordinate with supervisors.',
    },
    {
        question: 'How can a company post internships?',
        answer: 'Job Giver / HR users can register with the correct role and use their workspace to manage internship posting workflows.',
    },
    {
        question: 'How do I reset my password?',
        answer: 'If password recovery is unavailable in the current flow, contact the Skill Nest support team and we will guide you through account help.',
    },
];

const INITIAL_FORM = {
    fullName: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
};

export default function ContactPage() {
    const [formData, setFormData] = useState(INITIAL_FORM);
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);

    const hasErrors = useMemo(() => Object.keys(errors).length > 0, [errors]);

    const validateForm = () => {
        const nextErrors = {};

        if (!formData.fullName.trim()) {
            nextErrors.fullName = 'Full name is required.';
        }

        if (!formData.email.trim()) {
            nextErrors.email = 'Email is required.';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
            nextErrors.email = 'Please enter a valid email address.';
        }

        if (!formData.phone.trim()) {
            nextErrors.phone = 'Phone number is required.';
        }

        if (!formData.subject.trim()) {
            nextErrors.subject = 'Subject is required.';
        }

        if (!formData.message.trim()) {
            nextErrors.message = 'Message is required.';
        } else if (formData.message.trim().length < 10) {
            nextErrors.message = 'Please provide a little more detail in your message.';
        }

        setErrors(nextErrors);
        return Object.keys(nextErrors).length === 0;
    };

    const handleChange = (event) => {
        const { name, value } = event.target;
        setFormData((current) => ({ ...current, [name]: value }));
        setErrors((current) => {
            const updated = { ...current };
            delete updated[name];
            return updated;
        });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!validateForm()) {
            notifyWarning('Please correct the highlighted contact form fields.', 'Validation');
            return;
        }

        setLoading(true);
        try {
            await submitContactForm(formData);
            notifySuccess('Your message was sent successfully. The Skill Nest team will get back to you soon.', 'Message sent');
            setFormData(INITIAL_FORM);
            setErrors({});
        } catch (error) {
            console.log('Contact form payload:', formData);
            notifyError(
                error.response?.data?.message || 'Contact submission is not connected yet, but the form is ready for the backend flow.',
                'Contact request failed',
            );
        } finally {
            setLoading(false);
        }
    };

    const renderError = (field) =>
        errors[field] ? <p className="mt-2 text-xs font-bold text-rose-500">{errors[field]}</p> : null;

    return (
        <div className="space-y-8">
            <section className="relative overflow-hidden rounded-[2rem] border border-slate-200 bg-[#0F172A] text-white shadow-[0_24px_80px_rgba(15,23,42,0.18)]">
                <img
                    src="https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=1600&q=80"
                    alt="Professional team discussion"
                    className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(15,23,42,0.88)_0%,rgba(18,48,74,0.76)_52%,rgba(20,184,166,0.62)_100%)]" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_22%,rgba(56,189,248,0.12),transparent_26%),radial-gradient(circle_at_82%_22%,rgba(45,212,191,0.18),transparent_24%)]" />

                <div className="relative px-8 py-14 sm:px-10 lg:px-14 lg:py-16">
                    <p className="text-xs font-black uppercase tracking-[0.32em] text-teal-300">Contact Skill Nest</p>
                    <h1 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl">Contact Us</h1>
                    <p className="mt-5 max-w-3xl text-sm font-medium leading-7 text-slate-200 sm:text-base">
                        We’d love to hear from you. Reach out for support, inquiries, feedback, or partnership opportunities related to Skill Nest.
                    </p>
                </div>
            </section>

            <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <p className="text-sm font-medium leading-7 text-slate-600">
                    Skill Nest welcomes messages from interns, supervisors, HR and job givers, and public users who need help with the platform, internship workflows, technical support, or partnership discussions.
                </p>
            </section>

            <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <p className="text-xs font-black uppercase tracking-[0.28em] text-teal-600">Contact Info</p>
                <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-900">Reach the Skill Nest team</h2>

                <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
                    {contactInfo.map((item) => (
                        <article
                            key={item.title}
                            className="rounded-[1.75rem] border border-slate-200 bg-slate-50 p-5 shadow-sm"
                        >
                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0F172A] text-white">
                                <item.icon className="h-5 w-5" />
                            </div>
                            <h3 className="mt-4 text-lg font-black tracking-tight text-slate-900">{item.title}</h3>
                            <p className="mt-3 text-sm leading-7 text-slate-600">{item.value}</p>
                        </article>
                    ))}
                </div>
            </section>

            <section className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
                <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                    <p className="text-xs font-black uppercase tracking-[0.28em] text-teal-600">Contact Form</p>
                    <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-900">Send us a message</h2>

                    <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                            <div>
                                <label className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-500">Full Name</label>
                                <input
                                    type="text"
                                    name="fullName"
                                    value={formData.fullName}
                                    onChange={handleChange}
                                    className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 outline-none transition focus:border-teal-400 focus:bg-white"
                                    placeholder="Your full name"
                                />
                                {renderError('fullName')}
                            </div>

                            <div>
                                <label className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-500">Email</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 outline-none transition focus:border-teal-400 focus:bg-white"
                                    placeholder="you@example.com"
                                />
                                {renderError('email')}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                            <div>
                                <label className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-500">Phone Number</label>
                                <input
                                    type="text"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 outline-none transition focus:border-teal-400 focus:bg-white"
                                    placeholder="+94 ..."
                                />
                                {renderError('phone')}
                            </div>

                            <div>
                                <label className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-500">Subject</label>
                                <input
                                    type="text"
                                    name="subject"
                                    value={formData.subject}
                                    onChange={handleChange}
                                    className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 outline-none transition focus:border-teal-400 focus:bg-white"
                                    placeholder="How can we help?"
                                />
                                {renderError('subject')}
                            </div>
                        </div>

                        <div>
                            <label className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-500">Message</label>
                            <textarea
                                rows={6}
                                name="message"
                                value={formData.message}
                                onChange={handleChange}
                                className="mt-2 w-full resize-none rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700 outline-none transition focus:border-teal-400 focus:bg-white"
                                placeholder="Write your question, support request, or message here..."
                            />
                            {renderError('message')}
                        </div>

                        <button
                            type="submit"
                            disabled={loading || hasErrors}
                            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#0F172A] px-5 py-3 text-sm font-black uppercase tracking-[0.16em] text-white transition hover:bg-[#14B8A6] hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-70"
                        >
                            {loading ? 'Sending...' : 'Submit Message'}
                        </button>
                    </form>
                </div>

                <div className="space-y-6">
                    <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                        <p className="text-xs font-black uppercase tracking-[0.28em] text-teal-600">Support Categories</p>
                        <h2 className="mt-2 text-2xl font-black tracking-tight text-slate-900">Who we help</h2>

                        <div className="mt-6 space-y-4">
                            {supportCategories.map((item) => (
                                <article
                                    key={item.title}
                                    className="rounded-[1.5rem] border border-slate-200 bg-slate-50 p-4"
                                >
                                    <div className="flex items-start gap-4">
                                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
                                            <item.icon className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <h3 className="text-base font-black tracking-tight text-slate-900">{item.title}</h3>
                                            <p className="mt-2 text-sm leading-6 text-slate-600">{item.description}</p>
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>
                    </section>
                </div>
            </section>

            <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                <p className="text-xs font-black uppercase tracking-[0.28em] text-teal-600">FAQ / Quick Help</p>
                <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-900">Common support questions</h2>

                <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-2">
                    {faqItems.map((item) => (
                        <article
                            key={item.question}
                            className="rounded-[1.75rem] border border-slate-200 bg-slate-50 p-5 shadow-sm"
                        >
                            <h3 className="text-lg font-black tracking-tight text-slate-900">{item.question}</h3>
                            <p className="mt-3 text-sm leading-7 text-slate-600">{item.answer}</p>
                        </article>
                    ))}
                </div>
            </section>

            <section className="overflow-hidden rounded-[2rem] border border-slate-200 bg-[linear-gradient(135deg,#0f172a_0%,#12324a_52%,#14b8a6_100%)] p-6 text-white shadow-[0_24px_80px_rgba(15,23,42,0.14)] sm:p-8">
                <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                    <div className="max-w-3xl">
                        <p className="text-xs font-black uppercase tracking-[0.28em] text-teal-200">Need Help?</p>
                        <h2 className="mt-2 text-3xl font-black tracking-tight">Need help with your internship journey? Contact Skill Nest today.</h2>
                        <p className="mt-4 text-sm font-medium leading-7 text-slate-200">
                            Reach out for student support, supervisor coordination, internship posting questions, or general platform assistance.
                        </p>
                    </div>

                    <div className="inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-black uppercase tracking-[0.16em] text-slate-900">
                        <Briefcase className="h-4 w-4" />
                        Skill Nest Support
                    </div>
                </div>
            </section>
        </div>
    );
}
