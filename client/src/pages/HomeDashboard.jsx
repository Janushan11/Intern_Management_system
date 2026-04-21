import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const StatItem = ({ label, value }) => (
    <div className="flex flex-col border-r border-white/10 last:border-0 px-8 py-2">
        <span className="text-3xl font-black text-white mb-1 tracking-tighter">{value}</span>
        <span className="text-[10px] uppercase tracking-[0.2em] text-teal-400 font-bold">{label}</span>
    </div>
);

const ActionButton = ({ icon, label, to, color = "bg-white" }) => (
    <Link to={to} className="w-full">
        <motion.button 
            whileHover={{ x: 5 }}
            className={`w-full flex items-center justify-between p-4 rounded-xl border border-slate-200 group transition-all ${color === 'teal' ? 'bg-teal-600 text-white border-teal-500' : 'bg-white hover:bg-slate-50'}`}
        >
            <div className="flex items-center gap-3">
                <span className={`material-symbols-outlined text-2xl ${color === 'teal' ? 'text-white' : 'text-teal-600'}`}>{icon}</span>
                <span className="font-bold text-sm tracking-tight">{label}</span>
            </div>
            <span className="material-symbols-outlined text-xl opacity-0 group-hover:opacity-100 transition-opacity">chevron_right</span>
        </motion.button>
    </Link>
);

const RoleCard = ({ title, description, icon, delay }) => (
    <motion.div 
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ delay }}
        viewport={{ once: true }}
        className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm hover:shadow-xl hover:shadow-slate-200/50 transition-all group"
    >
        <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center text-teal-600 mb-6 group-hover:bg-teal-600 group-hover:text-white transition-colors">
            <span className="material-symbols-outlined text-3xl">{icon}</span>
        </div>
        <h3 className="text-xl font-black text-slate-800 mb-3">{title}</h3>
        <p className="text-slate-500 text-sm leading-relaxed mb-6">{description}</p>
        <button className="text-teal-600 font-bold text-sm flex items-center gap-2 group-hover:gap-3 transition-all">
            Learn More <span className="material-symbols-outlined text-lg">arrow_forward</span>
        </button>
    </motion.div>
);

const JobCard = ({ title, company, location, type, duration, skills }) => (
    <motion.div 
        whileHover={{ y: -5 }}
        className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
    >
        <div>
            <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400">
                    <span className="material-symbols-outlined text-2xl">business</span>
                </div>
                <span className="text-[10px] font-black uppercase tracking-wider px-2 py-1 bg-teal-50 text-teal-700 rounded-md">{type}</span>
            </div>
            <h3 className="font-bold text-slate-800 mb-1 line-clamp-1">{title}</h3>
            <p className="text-xs text-slate-500 mb-4">{company} • {location}</p>
            <div className="flex flex-wrap gap-2 mb-6">
                {skills.map(skill => (
                    <span key={skill} className="text-[9px] font-bold px-2 py-0.5 bg-slate-50 text-slate-600 rounded-full border border-slate-100">{skill}</span>
                ))}
            </div>
        </div>
        <div className="flex items-center justify-between pt-4 border-t border-slate-50">
            <span className="text-xs font-medium text-slate-400 flex items-center gap-1">
                <span className="material-symbols-outlined text-sm">schedule</span> {duration}
            </span>
            <button className="text-xs font-black text-teal-600 hover:underline">Details &rarr;</button>
        </div>
    </motion.div>
);

const HomeDashboard = () => {
    const { user } = useAuth();

    return (
        <div className="space-y-20 pb-20">
            {/* 1. HERO SECTION */}
            <section className="relative mt-[-40px] px-0 -mx-4 sm:-mx-6 lg:-mx-8">
                <div className="relative overflow-hidden bg-[#0F172A] min-h-[550px] lg:min-h-[600px] flex items-center py-12 px-8 lg:px-20">
                    {/* Background Visuals */}
                    <div className="absolute inset-0 z-0 opacity-10">
                        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_120%,#0D9488,transparent)]"></div>
                        <video 
                            autoPlay muted loop playsInline 
                            className="absolute top-0 left-0 w-full h-full object-cover grayscale opacity-20"
                        >
                            <source src="/src/assets/Employee_Enters_Office_Lobby_GIF.mp4" type="video/mp4" />
                        </video>
                    </div>

                    <div className="relative z-10 w-full max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-16">
                        {/* Left Content: Headline + Action Card */}
                        <div className="w-full lg:w-1/2 flex flex-col gap-8">
                            <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.6 }}
                            >
                                <span className="inline-block py-1 px-3 rounded-full bg-teal-500/10 border border-teal-500/20 text-teal-400 text-[10px] font-black uppercase tracking-widest mb-6">
                                    Next Gen Internship Ecosystem
                                </span>
                                <h1 className="text-5xl lg:text-7xl font-black text-white leading-[1.1] tracking-tight mb-6">
                                    {user ? `Welcome back, ` : `Start Your `} <br/>
                                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-300 italic">
                                        {user ? user.name.split(' ')[0] : 'Career Journey'}
                                    </span> <br/>
                                    {user ? `Ready for more?` : `Right Here.`}
                                </h1>
                                <p className="text-slate-400 text-lg font-medium leading-relaxed max-w-lg">
                                    {user ? `${user.name}, you're in the right place to track your growth and find your next breakthrough.` : "Skill Nest is the ultimate bridge between academic theory and professional excellence. Manage your growth, track your diary, and find your future."}
                                </p>
                            </motion.div>

                            {/* Floating Action Card */}
                            <motion.div 
                                initial={{ opacity: 0, y: 30 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3, duration: 0.6 }}
                                className="bg-white p-8 rounded-[32px] shadow-2xl shadow-black/40 w-full max-w-md"
                            >
                                <h2 className="text-slate-900 text-xl font-black mb-6 flex items-center gap-2">
                                    How can we help you?
                                    <span className="w-1.5 h-1.5 rounded-full bg-teal-500 animate-pulse"></span>
                                </h2>
                                <div className="space-y-3">
                                    <ActionButton to="/internships" icon="search" label="Find an Internship" color="teal" />
                                    <ActionButton to="/skill-assessment" icon="assignment_turned_in" label="Explore Skill Assessments" />
                                    <ActionButton to="/daily-diary" icon="book" label="Track Daily Diary" />
                                    <ActionButton to="/connect-supervisor" icon="hub" label="Connect with Supervisors" />
                                </div>
                            </motion.div>
                        </div>

                        {/* Right Content: Illustration */}
                        <div className="hidden lg:flex w-full lg:w-1/2 justify-center">
                            <motion.div
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.2, duration: 0.8 }}
                                className="relative w-full max-w-xl aspect-square"
                            >
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-teal-500/10 rounded-full blur-[120px]"></div>
                                <img 
                                    src="/src/assets/login_illustration.png" 
                                    alt="Professional student illustration" 
                                    className="relative z-10 w-full h-full object-contain filter drop-shadow-2xl"
                                />
                            </motion.div>
                        </div>
                    </div>
                </div>

                {/* HERO STATS BAR */}
                <div className="absolute bottom-0 left-0 w-full translate-y-1/2 px-8 lg:px-20 z-20">
                    <div className="max-w-7xl mx-auto bg-slate-900 border border-white/10 p-2 rounded-[2rem] shadow-xl backdrop-blur-xl">
                        <div className="flex flex-col md:flex-row justify-between items-center bg-slate-900/50 rounded-[1.8rem] py-4">
                            <StatItem label="Active Interns" value="2,400+" />
                            <StatItem label="Partner Firms" value="120+" />
                            <StatItem label="Total Jobs" value="450+" />
                            <div className="px-8 py-2 md:border-r-0 border-white/10 w-full md:w-auto text-center md:text-left">
                                <span className="text-3xl font-black text-white flex items-center justify-center md:justify-start gap-2">
                                    100% 
                                    <span className="material-symbols-outlined text-teal-400">verified</span>
                                </span>
                                <span className="text-[10px] uppercase tracking-[0.2em] text-teal-400 font-bold">Secure Access</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* 2. ROLE HIGHLIGHT SECTION */}
            <section className="pt-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-16">
                    <h2 className="text-4xl lg:text-5xl font-black text-slate-800 tracking-tight leading-tight">
                        Your Professional Journey, <br/>
                        <span className="text-teal-600 italic font-serif">Tailored for You.</span>
                    </h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <RoleCard 
                        delay={0.1}
                        icon="school"
                        title="The Intern"
                        description="Access learning materials, log your daily progress, and connect with industry mentors to kickstart your career."
                    />
                    <RoleCard 
                        delay={0.2}
                        icon="person_play"
                        title="The Associate"
                        description="Transition to higher-level projects, refine specialized skills, and participate in peer-to-peer knowledge sharing."
                    />
                    <RoleCard 
                        delay={0.3}
                        icon="award_star"
                        title="The Professional"
                        description="Certify your expertise through advanced assessments and lead innovation within your corporate placement."
                    />
                </div>
            </section>

            {/* 3. OPPORTUNITIES SECTION */}
            <section className="bg-slate-50 py-24 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-20">
                <div className="max-w-7xl mx-auto">
                    <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
                        <div>
                            <span className="text-xs font-black uppercase tracking-[0.3em] text-teal-600 mb-2 block">Premium Directory</span>
                            <h2 className="text-4xl font-black text-slate-800 tracking-tight">Recent Opportunities</h2>
                        </div>
                        <Link to="/internships" className="px-6 py-3 bg-white border border-slate-200 rounded-xl text-sm font-bold text-slate-700 hover:bg-slate-50 transition-all flex items-center gap-2">
                            View All Positions <span className="material-symbols-outlined text-lg">arrow_outward</span>
                        </Link>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        <JobCard 
                            title="Frontend Developer Intern"
                            company="TechGlobal Solutions"
                            location="Colombo, SL"
                            type="Remote"
                            duration="6 Months"
                            skills={["React", "Tailwind", "Vite"]}
                        />
                        <JobCard 
                            title="UI/UX Design Associate"
                            company="Creative Minds Lab"
                            location="Kandy, SL"
                            type="Hybrid"
                            duration="3 Months"
                            skills={["Figma", "Design Ops", "Prototyping"]}
                        />
                        <JobCard 
                            title="Backend Systems Intern"
                            company="DataOps Systems"
                            location="Virtual"
                            type="Remote"
                            duration="12 Months"
                            skills={["Node.js", "Express", "MongoDB"]}
                        />
                        <JobCard 
                            title="Full Stack Junior Role"
                            company="Innovation Hub"
                            location="Colombo, SL"
                            type="On-site"
                            duration="Ongoing"
                            skills={["MERN Stack", "AWS", "Docker"]}
                        />
                        <JobCard 
                            title="React Native Developer"
                            company="Mobile Logic"
                            location="Remote"
                            type="Full-time"
                            duration="6 Months"
                            skills={["Expo", "Redux", "Typescript"]}
                        />
                        <JobCard 
                            title="Quality Assurance Trainee"
                            company="SoftTest Corp"
                            location="Hybrid"
                            type="Intership"
                            duration="3 Months"
                            skills={["Selenium", "Jest", "TDD"]}
                        />
                        <JobCard 
                            title="Data Analyst Intern"
                            company="Insights & Analytics"
                            location="On-site"
                            type="Project Basis"
                            duration="4 Months"
                            skills={["Python", "SQL", "Pandas"]}
                        />
                        <JobCard 
                            title="Cloud Infrastructure Intern"
                            company="SkyNet Cloud"
                            location="Virtual"
                            type="Remote"
                            duration="6 Months"
                            skills={["AWS", "Azure", "Terraform"]}
                        />
                    </div>
                </div>
            </section>

            {/* 4. ABOUT / PLATFORM INFO */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                    <div>
                        <span className="text-xs font-black uppercase tracking-[0.3em] text-teal-600 mb-4 block">Unified Management</span>
                        <h2 className="text-4xl lg:text-5xl font-black text-slate-800 tracking-tight leading-tight mb-8">
                            Everything You Need to <br/>
                            <span className="text-teal-600">Succeed as an Intern.</span>
                        </h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-10">
                            {[
                                { title: "Daily Diary", icon: "edit_note", desc: "Log daily tasks and learnings." },
                                { title: "Job Portal", icon: "work_history", desc: "Find the best career matches." },
                                { title: "Skill Assessment", icon: "psychology", desc: "Validated skills certification." },
                                { title: "Report Engine", icon: "analytics", desc: "Track progress through data." },
                                { title: "Supervisory Connection", icon: "groups", desc: "Direct channel to mentors." },
                                { title: "Admin Insights", icon: "dashboard_customize", desc: "System-wide overview." }
                            ].map((item, idx) => (
                                <div key={idx} className="flex gap-4">
                                    <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center text-teal-600">
                                        <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-slate-800 text-sm mb-1">{item.title}</h4>
                                        <p className="text-xs text-slate-500 leading-relaxed">{item.desc}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="mt-12 flex gap-4">
                            <button className="px-8 py-3 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition-all">Get Started Now</button>
                            <button className="px-8 py-3 bg-white border border-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-50 transition-all">Watch Demo</button>
                        </div>
                    </div>
                    <div className="relative">
                        <div className="absolute -top-10 -right-10 w-64 h-64 bg-teal-500/10 rounded-full blur-[100px]"></div>
                        <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-cyan-500/10 rounded-full blur-[100px]"></div>
                        <div className="bg-white p-4 rounded-[40px] shadow-2xl border border-slate-100 relative z-10">
                            <img src="/src/assets/register_illustration.png" alt="Platform features" className="rounded-[32px] w-full" />
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default HomeDashboard;

