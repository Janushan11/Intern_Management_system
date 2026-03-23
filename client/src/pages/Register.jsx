import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import registerVideo from '../assets/Animated_Interview_GIF_Ready.mp4';
import { useAuth } from '../context/AuthContext';
import { register as apiRegister } from '../services/api';
import { notifyError, notifySuccess, notifyWarning } from '../utils/toast';

const Register = () => {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [videoAvailable, setVideoAvailable] = useState(true);
    const [formData, setFormData] = useState({
        fullName: '',
        university: '',
        email: '',
        phone: '',
        studentId: '',
        role: '',
        password: '',
        confirmPassword: ''
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (formData.password !== formData.confirmPassword) {
            notifyWarning('Password and confirm password must match.', 'Check your form');
            return setError('Passwords do not match');
        }

        setLoading(true);
        setError('');
        try {
            const { data } = await apiRegister({
                name: formData.fullName,
                email: formData.email,
                password: formData.password,
                university: formData.university,
                phone: formData.phone,
                studentId: formData.studentId,
                role: 'intern' // Force intern role on registration for now
            });
            // Auto login after registration
            login(data);
            notifySuccess('Your intern account has been created and signed in.', 'Registration successful');
            navigate('/');
        } catch (err) {
            const message = err.response?.data?.message || 'Registration failed';
            setError(message);
            notifyError(message, 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="relative min-h-screen w-full overflow-hidden bg-[#0F172A] flex items-center justify-center p-4 md:p-8">
            {/* Full-screen Background Video with Dark Overlay */}
            <div className="absolute inset-0 z-0">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_22%,rgba(20,184,166,0.16),transparent_28%),radial-gradient(circle_at_78%_14%,rgba(56,189,248,0.12),transparent_24%),radial-gradient(circle_at_68%_82%,rgba(45,212,191,0.10),transparent_28%),linear-gradient(145deg,#091427_0%,#0f172a_48%,#121f3b_100%)]"></div>
                <div className="absolute -left-20 top-20 h-72 w-72 rounded-full bg-teal-500/10 blur-[120px]"></div>
                <div className="absolute right-10 top-10 h-80 w-80 rounded-full bg-cyan-400/10 blur-[140px]"></div>
                <div className="absolute bottom-0 right-1/4 h-72 w-72 rounded-full bg-emerald-400/10 blur-[130px]"></div>
                {videoAvailable && (
                    <video
                        src={registerVideo}
                        autoPlay
                        loop
                        muted
                        playsInline
                        onError={() => setVideoAvailable(false)}
                        className="absolute inset-0 h-full w-full object-cover opacity-45 mix-blend-screen"
                    />
                )}
                {/* Gradient Overlay to ensure readability and premium feel */}
                <div className="absolute inset-0 bg-gradient-to-tl from-[#0B1730]/95 via-[#0F172A]/85 to-[#14B8A6]/20 backdrop-blur-[4px]"></div>
            </div>

            {/* Main Content Area */}
            <div className="relative z-10 w-full max-w-7xl flex flex-col xl:flex-row items-center justify-between gap-12 xl:gap-20 h-full">
                
                {/* Left Branding Area */}
                <motion.div 
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.8 }}
                    className="flex-1 text-center xl:text-left text-white hidden lg:flex flex-col justify-center"
                >
                    <div className="inline-flex items-center gap-3 mb-8 bg-white/10 px-5 py-2.5 rounded-2xl backdrop-blur-md border border-white/10 xl:self-start self-center">
                        <div className="w-10 h-10 bg-teal-500 rounded-xl flex items-center justify-center shadow-lg shadow-teal-500/30">
                            <span className="material-symbols-outlined text-[24px] text-white">architecture</span>
                        </div>
                        <span className="text-xl font-black tracking-tight uppercase">Skill Nest</span>
                    </div>

                    <h1 className="text-5xl lg:text-6xl xl:text-7xl font-black leading-[1.1] tracking-tight mb-6">
                        Architect your <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-300">future identity.</span>
                    </h1>
                    
                    <p className="text-lg text-slate-300 font-medium leading-relaxed xl:max-w-lg max-w-2xl mx-auto xl:mx-0 mb-12">
                        Join an elite ecosystem of interns and industry leaders. Manage your progress, showcase your impact, and curate your career path with precision.
                    </p>

                    {/* Feature Badges */}
                    <div className="flex flex-wrap justify-center xl:justify-start items-center gap-6 bg-white/5 py-4 px-8 rounded-2xl backdrop-blur-sm border border-white/5 shadow-xl shadow-black/20 xl:self-start inline-flex">
                        <div className="flex items-center gap-3">
                            <div className="bg-teal-500/20 p-2 rounded-lg">
                                <span className="material-symbols-outlined text-teal-400 text-xl filled-icon">check_circle</span>
                            </div>
                            <span className="text-slate-200 font-bold text-sm tracking-wide uppercase">Accredited Programs</span>
                        </div>
                        <div className="w-px h-8 bg-white/10 hidden sm:block"></div>
                        <div className="flex items-center gap-3">
                            <div className="bg-teal-500/20 p-2 rounded-lg">
                                <span className="material-symbols-outlined text-teal-400 text-xl filled-icon">public</span>
                            </div>
                            <span className="text-slate-200 font-bold text-sm tracking-wide uppercase">Global Network</span>
                        </div>
                    </div>
                </motion.div>

                {/* Right Form Area */}
                <motion.div 
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                    className="w-full max-w-[800px] xl:max-w-[700px] shrink-0"
                >
                    <div className="bg-slate-900/60 backdrop-blur-xl border border-white/10 p-8 md:p-10 rounded-[2.5rem] shadow-2xl shadow-black/60 relative overflow-hidden group">
                        {/* Decorative glass reflection */}
                        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-teal-400/50 to-transparent opacity-50 group-hover:opacity-100 transition-opacity duration-700"></div>
                        
                        <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
                            <div className="w-10 h-10 bg-teal-500 rounded-xl flex items-center justify-center">
                                <span className="material-symbols-outlined text-[24px] text-white">architecture</span>
                            </div>
                            <span className="text-xl font-black tracking-tight text-white uppercase">Skill Nest</span>
                        </div>

                        <header className="mb-8 text-center md:text-left text-white flex justify-between items-end">
                            <div>
                                <h2 className="text-3xl font-black tracking-tight mb-2">Create Account</h2>
                                <p className="text-slate-300 font-medium text-sm">Start your curated internship journey today.</p>
                            </div>
                        </header>
                        
                        {error && <p className="mb-6 text-rose-300 font-bold bg-rose-500/20 px-4 py-3 rounded-xl border border-rose-500/30 text-sm backdrop-blur-md">{error}</p>}

                        <form onSubmit={handleSubmit} className="space-y-5">
                            {/* Two Column Grid layout for inputs */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                {/* Name Input */}
                                <div className="space-y-2 relative">
                                    <label className="text-[10px] font-black text-slate-300 uppercase tracking-widest ml-1">Full Identity</label>
                                    <div className="relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-300 text-[18px] pointer-events-none">person</span>
                                        <input
                                            type="text"
                                            name="fullName"
                                            placeholder="John Doe"
                                            value={formData.fullName}
                                            onChange={handleChange}
                                            required
                                            className="w-full pl-11 pr-5 py-3.5 bg-black/20 border border-white/10 hover:border-white/20 focus:border-teal-500/50 focus:bg-white/5 rounded-2xl text-white font-semibold focus:ring-4 focus:ring-teal-500/10 transition-all placeholder:text-slate-300/70 outline-none text-sm"
                                        />
                                    </div>
                                </div>

                                {/* Email Input */}
                                <div className="space-y-2 relative">
                                    <label className="text-[10px] font-black text-slate-300 uppercase tracking-widest ml-1">Transmission Node</label>
                                    <div className="relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-300 text-[18px] pointer-events-none">mail</span>
                                        <input
                                            type="email"
                                            name="email"
                                            placeholder="john@example.com"
                                            value={formData.email}
                                            onChange={handleChange}
                                            required
                                            className="w-full pl-11 pr-5 py-3.5 bg-black/20 border border-white/10 hover:border-white/20 focus:border-teal-500/50 focus:bg-white/5 rounded-2xl text-white font-semibold focus:ring-4 focus:ring-teal-500/10 transition-all placeholder:text-slate-300/70 outline-none text-sm"
                                        />
                                    </div>
                                </div>

                                {/* Phone Input */}
                                <div className="space-y-2 relative">
                                    <label className="text-[10px] font-black text-slate-300 uppercase tracking-widest ml-1">Direct Link (Phone)</label>
                                    <div className="relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-300 text-[18px] pointer-events-none">call</span>
                                        <input
                                            type="tel"
                                            name="phone"
                                            placeholder="+94 77 000 0000"
                                            value={formData.phone}
                                            onChange={handleChange}
                                            required
                                            className="w-full pl-11 pr-5 py-3.5 bg-black/20 border border-white/10 hover:border-white/20 focus:border-teal-500/50 focus:bg-white/5 rounded-2xl text-white font-semibold focus:ring-4 focus:ring-teal-500/10 transition-all placeholder:text-slate-300/70 outline-none text-sm"
                                        />
                                    </div>
                                </div>

                                {/* University Input */}
                                <div className="space-y-2 relative">
                                    <label className="text-[10px] font-black text-slate-300 uppercase tracking-widest ml-1">Academic Node</label>
                                    <div className="relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-300 text-[18px] pointer-events-none">school</span>
                                        <input
                                            type="text"
                                            name="university"
                                            placeholder="Design Institute"
                                            value={formData.university}
                                            onChange={handleChange}
                                            required
                                            className="w-full pl-11 pr-5 py-3.5 bg-black/20 border border-white/10 hover:border-white/20 focus:border-teal-500/50 focus:bg-white/5 rounded-2xl text-white font-semibold focus:ring-4 focus:ring-teal-500/10 transition-all placeholder:text-slate-300/70 outline-none text-sm"
                                        />
                                    </div>
                                </div>

                                {/* Student ID Input */}
                                <div className="space-y-2 relative">
                                    <label className="text-[10px] font-black text-slate-300 uppercase tracking-widest ml-1">Student Reference ID</label>
                                    <div className="relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-300 text-[18px] pointer-events-none">badge</span>
                                        <input
                                            type="text"
                                            name="studentId"
                                            placeholder="ID-882910"
                                            value={formData.studentId}
                                            onChange={handleChange}
                                            required
                                            className="w-full pl-11 pr-5 py-3.5 bg-black/20 border border-white/10 hover:border-white/20 focus:border-teal-500/50 focus:bg-white/5 rounded-2xl text-white font-semibold focus:ring-4 focus:ring-teal-500/10 transition-all placeholder:text-slate-300/70 outline-none text-sm"
                                        />
                                    </div>
                                </div>

                                {/* Role Selector */}
                                <div className="space-y-2 relative">
                                    <label className="text-[10px] font-black text-slate-300 uppercase tracking-widest ml-1">Core Mission Scope</label>
                                    <div className="relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-300 text-[18px] pointer-events-none">work</span>
                                        <select
                                            name="role"
                                            value={formData.role}
                                            onChange={handleChange}
                                            required
                                            className="w-full pl-11 pr-10 py-3.5 bg-black/20 border border-white/10 hover:border-white/20 focus:border-teal-500/50 focus:bg-white/5 rounded-2xl text-white font-semibold focus:ring-4 focus:ring-teal-500/10 transition-all appearance-none cursor-pointer outline-none text-sm [&>option]:bg-slate-900 [&>option]:text-white"
                                        >
                                            <option value="" disabled className="text-slate-500">Select Role</option>
                                            <option value="software">Software Engineering</option>
                                            <option value="design">Product Design</option>
                                            <option value="marketing">Marketing & Growth</option>
                                            <option value="data">Data Analytics</option>
                                        </select>
                                        <span className="absolute right-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-300 text-[20px] pointer-events-none">expand_more</span>
                                    </div>
                                </div>

                                {/* Password Input */}
                                <div className="space-y-2 relative">
                                    <label className="text-[10px] font-black text-slate-300 uppercase tracking-widest ml-1">Access Protocol</label>
                                    <div className="relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-300 text-[18px] pointer-events-none">lock</span>
                                        <input
                                            type="password"
                                            name="password"
                                            placeholder="••••••••"
                                            value={formData.password}
                                            onChange={handleChange}
                                            required
                                            className="w-full pl-11 pr-5 py-3.5 bg-black/20 border border-white/10 hover:border-white/20 focus:border-teal-500/50 focus:bg-white/5 rounded-2xl text-white font-semibold focus:ring-4 focus:ring-teal-500/10 transition-all placeholder:text-slate-300/70 outline-none text-sm"
                                        />
                                    </div>
                                </div>

                                {/* Confirm Password Input */}
                                <div className="space-y-2 relative">
                                    <label className="text-[10px] font-black text-slate-300 uppercase tracking-widest ml-1">Verify Protocol</label>
                                    <div className="relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-300 text-[18px] pointer-events-none">check_circle</span>
                                        <input
                                            type="password"
                                            name="confirmPassword"
                                            placeholder="••••••••"
                                            value={formData.confirmPassword}
                                            onChange={handleChange}
                                            required
                                            className="w-full pl-11 pr-5 py-3.5 bg-black/20 border border-white/10 hover:border-white/20 focus:border-teal-500/50 focus:bg-white/5 rounded-2xl text-white font-semibold focus:ring-4 focus:ring-teal-500/10 transition-all placeholder:text-slate-300/70 outline-none text-sm"
                                        />
                                    </div>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-4 bg-teal-500 text-slate-900 rounded-2xl text-[14px] font-black uppercase tracking-widest shadow-[0_0_20px_rgba(20,184,166,0.2)] hover:bg-teal-400 hover:shadow-[0_0_30px_rgba(20,184,166,0.4)] active:scale-[0.98] transition-all flex items-center justify-center gap-3 mt-6 disabled:opacity-70 border border-teal-400/50"
                            >
                                {loading ? 'Processing...' : 'Establish Identity'}
                                <span className="material-symbols-outlined text-[20px]">person_add</span>
                            </button>
                        </form>

                        <footer className="mt-8 pt-6 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
                            <p className="text-slate-300 font-medium text-sm">Already have an account?</p>
                            <Link to="/login" className="w-full md:w-auto">
                                <button className="w-full md:w-auto px-8 py-3.5 bg-white/5 border border-white/10 text-white rounded-2xl text-[12px] font-black uppercase tracking-widest hover:bg-white/10 transition-all focus:ring-4 focus:ring-white/5 outline-none">
                                    Sign In Instead
                                </button>
                            </Link>
                        </footer>
                    </div>
                    <p className="text-[10px] text-slate-500 font-bold tracking-widest text-center mt-6">
                        © 2026 SKILL NEST INTERNSHIP MANAGEMENT. ALL RIGHTS RESERVED.
                    </p>
                </motion.div>
            </div>
        </div>
    );
};

export default Register;
