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
    ArrowRight,
    Loader2,
    Send,
    HelpCircle,
    CheckCircle2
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
        <div className="space-y-12 bg-[#F8FAFC] pb-20">
            {/* Hero Section */}
            <section className="relative mx-4 mt-8 overflow-hidden rounded-[3rem] border border-slate-200 bg-[#0F172A] text-white shadow-[0_24px_80px_rgba(15,23,42,0.18)] sm:mx-8 2xl:mx-10">
                <img
                    src="https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=1600&q=80"
                    alt="Professional team discussion"
                    className="absolute inset-0 h-full w-full object-cover opacity-30 grayscale"
                />
                <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(15,23,42,0.95)_0%,rgba(18,48,74,0.85)_52%,rgba(20,184,166,0.7)_100%)]" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_22%,rgba(56,189,248,0.15),transparent_30%),radial-gradient(circle_at_82%_22%,rgba(45,212,191,0.2),transparent_28%)]" />

                <div className="relative px-8 py-20 sm:px-12 lg:px-20 lg:py-24 xl:max-w-5xl 2xl:max-w-6xl">
                    <p className="text-[10px] font-black uppercase tracking-[0.4em] text-teal-300 mb-4 opacity-80">Connectivity Node</p>
                    <h1 className="text-5xl sm:text-7xl font-black tracking-tighter leading-[0.9] font-manrope">Contact <span className="text-teal-400">Hub</span></h1>
                    <p className="mt-8 text-base font-medium leading-8 text-slate-200 opacity-90 border-l-2 border-teal-500/30 pl-6 italic max-w-2xl">
                        Our specialized support infrastructure is designed to facilitate seamless communication between interns, supervisors, and enterprise partners.
                    </p>
                </div>
            </section>

            <div className="mx-auto w-full max-w-[min(100%,1720px)] space-y-24 px-6 sm:px-10 xl:px-14 2xl:px-20">
                {/* Secondary Header / Description */}
                <section className="bg-white border border-slate-200 rounded-[2.5rem] p-8 sm:p-10 shadow-sm relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-teal-50 rounded-full blur-3xl -mr-16 -mt-16 opacity-50 group-hover:bg-teal-100 transition-colors" />
                    <p className="relative z-10 max-w-6xl text-sm font-medium leading-8 text-slate-600 xl:text-[15px]">
                        Skill Nest implements a centralized communication protocol for all ecosystem participants. Whether you are an intern seeking guidance, a supervisor monitoring progress, or a corporate partner managing postings, our team is synchronized to assist with technical, operational, and strategic inquiries.
                    </p>
                </section>

                {/* Contact Info Cards */}
                <section className="space-y-12">
                    <div className="text-center space-y-4">
                        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-teal-600 opacity-80">Access Points</p>
                        <h2 className="text-4xl font-black tracking-tight text-slate-900 font-manrope uppercase">Operational Channels</h2>
                    </div>

                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4 2xl:gap-8">
                        {contactInfo.map((item) => (
                            <article
                                key={item.title}
                                className="group relative bg-white border border-slate-200 rounded-[2rem] p-8 shadow-sm transition-all duration-500 hover:-translate-y-2 hover:border-teal-200 hover:shadow-xl group"
                            >
                                <div className="space-y-6">
                                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0F172A] text-white shadow-xl group-hover:bg-teal-500 group-hover:text-slate-950 transition-all duration-500 group-hover:rotate-6">
                                        <item.icon className="h-6 w-6" />
                                    </div>
                                    <div className="space-y-2">
                                        <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 leading-none">{item.title}</h3>
                                        <p className="text-sm font-black text-slate-900 tracking-tight leading-relaxed font-manrope">{item.value}</p>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                </section>

                {/* Main Interaction Section */}
                <section className="grid items-start gap-10 xl:grid-cols-[1.3fr_0.85fr] 2xl:grid-cols-[1.45fr_0.8fr] 2xl:gap-12">
                    {/* Form Container */}
                    <div className="relative overflow-hidden rounded-[3rem] border border-slate-200 bg-white p-8 shadow-[0_32px_120px_rgba(15,23,42,0.06)] group sm:p-12 2xl:p-14">
                        <div className="relative z-10 space-y-10">
                            <div>
                                <p className="text-[10px] font-black uppercase tracking-[0.35em] text-teal-600 mb-2">Transmission Protocol</p>
                                <h2 className="text-4xl font-black tracking-tight text-slate-900 font-manrope uppercase">Send Discourse</h2>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                    <div className="space-y-2">
                                        <label className="text-[9px] font-black uppercase tracking-[0.25em] text-slate-400 ml-4">Subject Name</label>
                                        <input
                                            type="text"
                                            name="fullName"
                                            value={formData.fullName}
                                            onChange={handleChange}
                                            className="w-full rounded-[1.5rem] border border-slate-100 bg-slate-50 px-6 py-4 text-xs font-bold text-slate-900 outline-none transition-all placeholder:text-slate-300 focus:border-teal-400 focus:bg-white focus:ring-4 focus:ring-teal-500/5 shadow-inner"
                                            placeholder="Identity recorded"
                                        />
                                        {renderError('fullName')}
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[9px] font-black uppercase tracking-[0.25em] text-slate-400 ml-4">Email Address</label>
                                        <input
                                            type="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            className="w-full rounded-[1.5rem] border border-slate-100 bg-slate-50 px-6 py-4 text-xs font-bold text-slate-900 outline-none transition-all placeholder:text-slate-300 focus:border-teal-400 focus:bg-white focus:ring-4 focus:ring-teal-500/5 shadow-inner"
                                            placeholder="network@node.com"
                                        />
                                        {renderError('email')}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                                    <div className="space-y-2">
                                        <label className="text-[9px] font-black uppercase tracking-[0.25em] text-slate-400 ml-4">Phone Sequence</label>
                                        <input
                                            type="text"
                                            name="phone"
                                            value={formData.phone}
                                            onChange={handleChange}
                                            className="w-full rounded-[1.5rem] border border-slate-100 bg-slate-50 px-6 py-4 text-xs font-bold text-slate-900 outline-none transition-all placeholder:text-slate-300 focus:border-teal-400 focus:bg-white focus:ring-4 focus:ring-teal-500/5 shadow-inner"
                                            placeholder="+94 ..."
                                        />
                                        {renderError('phone')}
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[9px] font-black uppercase tracking-[0.25em] text-slate-400 ml-4">Topic Header</label>
                                        <input
                                            type="text"
                                            name="subject"
                                            value={formData.subject}
                                            onChange={handleChange}
                                            className="w-full rounded-[1.5rem] border border-slate-100 bg-slate-50 px-6 py-4 text-xs font-bold text-slate-900 outline-none transition-all placeholder:text-slate-300 focus:border-teal-400 focus:bg-white focus:ring-4 focus:ring-teal-500/5 shadow-inner"
                                            placeholder="Help required?"
                                        />
                                        {renderError('subject')}
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[9px] font-black uppercase tracking-[0.25em] text-slate-400 ml-4">Discourse Payload</label>
                                    <textarea
                                        rows={5}
                                        name="message"
                                        value={formData.message}
                                        onChange={handleChange}
                                        className="w-full resize-none rounded-[2rem] border border-slate-100 bg-slate-50 px-8 py-6 text-xs font-medium text-slate-700 outline-none transition-all placeholder:text-slate-300 focus:border-teal-400 focus:bg-white focus:ring-4 focus:ring-teal-500/5 shadow-inner leading-relaxed"
                                        placeholder="Synchronizing data message..."
                                    />
                                    {renderError('message')}
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading || hasErrors}
                                    className="group inline-flex w-full items-center justify-center gap-3 rounded-[1.5rem] bg-[#0F172A] px-10 py-5 text-[11px] font-black uppercase tracking-widest text-white transition-all hover:bg-teal-500 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50 active:scale-95 shadow-xl shadow-slate-200"
                                >
                                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4 group-hover:translate-x-1 transition-transform" />}
                                    {loading ? 'Transmitting...' : 'Initiate Transmission'}
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* Meta Sidebar Info */}
                    <div className="space-y-8 xl:sticky xl:top-36">
                        <section className="bg-white border border-slate-200 rounded-[2.5rem] p-8 shadow-sm group">
                            <div className="flex items-center gap-4 mb-8">
                                <div className="h-12 w-12 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center">
                                    <HelpCircle className="h-6 w-6" />
                                </div>
                                <h2 className="text-xl font-black tracking-tight text-slate-900 font-manrope uppercase">Role Support</h2>
                            </div>

                            <div className="space-y-4">
                                {supportCategories.map((item) => (
                                    <article
                                        key={item.title}
                                        className="group/item relative rounded-2xl border border-slate-100 bg-slate-50/50 p-5 transition-all hover:bg-white hover:border-teal-200 hover:shadow-md"
                                    >
                                        <div className="flex items-start gap-4">
                                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-slate-400 group-hover/item:bg-teal-500 group-hover/item:text-slate-900 transition-all duration-300">
                                                <item.icon className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <h3 className="text-sm font-black tracking-tight text-slate-900 font-manrope leading-tight">{item.title}</h3>
                                                <p className="mt-2 text-[11px] font-medium leading-relaxed text-slate-500 opacity-80">{item.description}</p>
                                            </div>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        </section>
                    </div>
                </section>

                {/* FAQ Section */}
                <section className="space-y-12">
                    <div className="text-center space-y-4">
                        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-teal-600 opacity-80">Knowledge Retrieval</p>
                        <h2 className="text-4xl font-black tracking-tight text-slate-900 font-manrope uppercase">Common Discourse</h2>
                    </div>

                    <div className="grid grid-cols-1 gap-6 xl:grid-cols-2 2xl:gap-8">
                        {faqItems.map((item) => (
                            <article
                                key={item.question}
                                className="group bg-white border border-slate-200 rounded-[2rem] p-8 shadow-sm transition-all hover:border-teal-200 hover:shadow-md relative overflow-hidden"
                            >
                                <div className="absolute top-0 right-0 w-16 h-16 bg-slate-50 rounded-full blur-2xl -mr-8 -mt-8 group-hover:bg-teal-50 transition-colors" />
                                <div className="relative z-10 space-y-4">
                                    <h3 className="text-base font-black tracking-tight text-slate-900 font-manrope leading-snug">{item.question}</h3>
                                    <div className="h-0.5 w-6 bg-slate-100 group-hover:w-full group-hover:bg-teal-500 transition-all duration-700" />
                                    <p className="text-xs font-medium leading-relaxed text-slate-500 opacity-90">{item.answer}</p>
                                </div>
                            </article>
                        ))}
                    </div>
                </section>

                {/* Call to Action Card */}
                <section className="pb-12">
                    <div className="overflow-hidden rounded-[3rem] border border-slate-200 bg-[#0F172A] p-10 sm:p-12 text-white shadow-[0_24px_80px_rgba(15,23,42,0.12)] relative">
                        <div className="absolute inset-0 bg-[linear-gradient(135deg,#0f172a_0%,#12324a_52%,#14b8a6_100%)] opacity-80" />
                        <div className="relative z-10 flex flex-col gap-10 lg:flex-row lg:items-center lg:justify-between">
                            <div className="max-w-3xl space-y-4">
                                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-teal-400">Node Validation</p>
                                <h2 className="text-3xl font-black tracking-tight font-manrope leading-tight uppercase">Ready to synchronize with <br/>Skill Nest?</h2>
                                <p className="text-sm font-medium leading-7 text-slate-200 opacity-80 italic">
                                    Our support cluster is standing by to ensure your internship node is operating at maximum efficiency.
                                </p>
                            </div>

                            <div className="inline-flex items-center gap-4 rounded-[1.5rem] bg-teal-500 px-10 py-5 text-[11px] font-black uppercase tracking-widest text-[#0F172A] shadow-xl shadow-teal-500/10">
                                <Briefcase className="h-4 w-4" />
                                Support Synchronized
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        </div>
    );
}
