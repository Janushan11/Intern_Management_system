import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import loginVideo from '../assets/Employee_Enters_Office_Lobby_GIF.mp4';
import { useAuth } from '../context/AuthContext';
import { createAdminQrSession, getAdminQrSessionStatus, login as apiLogin } from '../services/api';
import { notifyError, notifyInfo, notifySuccess } from '../utils/toast';

const Login = () => {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [videoAvailable, setVideoAvailable] = useState(true);
    const [qrLoading, setQrLoading] = useState(false);
    const [qrSession, setQrSession] = useState(null);
    const [qrError, setQrError] = useState('');
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        rememberMe: false
    });

    useEffect(() => {
        if (!qrSession?.sessionToken) {
            return undefined;
        }

        const intervalId = window.setInterval(async () => {
            try {
                const { data } = await getAdminQrSessionStatus(qrSession.sessionToken);

                if (data.status === 'approved' && data.auth) {
                    window.clearInterval(intervalId);
                    login(data.auth);
                    notifySuccess('QR approval completed. Welcome back to the admin console.', 'QR login approved');
                    navigate('/admin');
                } else if (data.status === 'consumed') {
                    window.clearInterval(intervalId);
                }
            } catch (err) {
                const status = err.response?.status;

                if (status === 410) {
                    window.clearInterval(intervalId);
                    setQrSession(null);
                    setQrError('This QR session expired. Generate a new one to continue.');
                    notifyInfo('The admin QR session expired. Please generate a new one.', 'QR expired');
                } else if (status === 404) {
                    window.clearInterval(intervalId);
                    setQrSession(null);
                    setQrError('This QR session is no longer available.');
                }
            }
        }, 2000);

        return () => window.clearInterval(intervalId);
    }, [qrSession?.sessionToken, login, navigate]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData({
            ...formData,
            [name]: type === 'checkbox' ? checked : value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const { data } = await apiLogin({ email: formData.email, password: formData.password });
            login(data);
            notifySuccess(
                data.role === 'admin' ? 'Welcome back to the admin console.' : 'You have signed in successfully.',
                'Login successful'
            );
            if (data.role === 'admin') {
                navigate('/admin');
            } else {
                navigate('/');
            }
        } catch (err) {
            const message = err.response?.data?.message || 'Login failed';
            setError(message);
            notifyError(message, 'Invalid credentials');
        } finally {
            setLoading(false);
        }
    };

    const handleCreateQrSession = async () => {
        setQrLoading(true);
        setQrError('');

        try {
            const email = formData.email.trim();

            if (!email) {
                setQrError('Enter the admin email first, then generate the QR code.');
                return;
            }

            const { data } = await createAdminQrSession({ email });
            setQrSession(data);
            notifyInfo('Scan the QR with your phone, then approve the desktop sign-in.', 'QR ready');
        } catch (err) {
            setQrSession(null);
            setQrError(err.response?.data?.message || 'Could not create the admin QR session.');
        } finally {
            setQrLoading(false);
        }
    };

    const qrImageUrl = qrSession?.qrUrl
        ? `https://api.qrserver.com/v1/create-qr-code/?size=280x280&data=${encodeURIComponent(qrSession.qrUrl)}`
        : '';

    return (
        <div className="relative min-h-screen w-full overflow-hidden bg-[#0F172A] flex items-center justify-center p-4 md:p-8">
            {/* Full-screen Background Video with Dark Overlay */}
            <div className="absolute inset-0 z-0">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(20,184,166,0.16),transparent_28%),radial-gradient(circle_at_80%_18%,rgba(56,189,248,0.12),transparent_24%),radial-gradient(circle_at_50%_78%,rgba(14,165,233,0.10),transparent_30%),linear-gradient(135deg,#0b1730_0%,#0f172a_45%,#111c3a_100%)]"></div>
                <div className="absolute -left-20 top-24 h-72 w-72 rounded-full bg-teal-500/10 blur-[120px]"></div>
                <div className="absolute right-0 top-0 h-80 w-80 rounded-full bg-cyan-400/10 blur-[140px]"></div>
                <div className="absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-sky-500/10 blur-[120px]"></div>
                {videoAvailable && (
                    <video
                        src={loginVideo}
                        autoPlay
                        loop
                        muted
                        playsInline
                        onError={() => setVideoAvailable(false)}
                        className="absolute inset-0 h-full w-full object-cover opacity-45 mix-blend-screen"
                    />
                )}
                {/* Gradient Overlay to ensure readability and premium feel */}
                <div className="absolute inset-0 bg-gradient-to-br from-[#0B1730]/90 via-[#0F172A]/80 to-[#14B8A6]/30 backdrop-blur-[4px]"></div>
            </div>

            {/* Main Content Area */}
            <div className="relative z-10 w-full max-w-6xl flex flex-col md:flex-row items-center justify-between gap-12 xl:gap-24">
                
                {/* Left Branding Area */}
                <motion.div 
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.8 }}
                    className="flex-1 text-center md:text-left text-white hidden md:flex flex-col justify-center"
                >
                    <div className="inline-flex items-center gap-3 mb-8 bg-white/10 px-5 py-2.5 rounded-2xl backdrop-blur-md border border-white/10 self-start">
                        <div className="w-10 h-10 bg-teal-500 rounded-xl flex items-center justify-center shadow-lg shadow-teal-500/30">
                            <span className="material-symbols-outlined text-[24px] text-white">architecture</span>
                        </div>
                        <span className="text-xl font-black tracking-tight uppercase">Skill Nest</span>
                    </div>

                    <h1 className="text-5xl lg:text-6xl xl:text-7xl font-black leading-[1.1] tracking-tight mb-6">
                        Resume your <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-cyan-300">professional journey.</span>
                    </h1>
                    
                    <p className="text-lg text-slate-300 font-medium leading-relaxed max-w-lg mb-12">
                        Access your curated workspace, track your internship progress, and connect with industry leaders in one secure, seamless platform.
                    </p>

                    {/* Feature Badges */}
                    <div className="flex items-center gap-6 bg-white/5 py-4 px-8 rounded-2xl backdrop-blur-sm border border-white/5 self-start shadow-xl shadow-black/20">
                        <div className="flex items-center gap-3">
                            <div className="bg-teal-500/20 p-2 rounded-lg">
                                <span className="material-symbols-outlined text-teal-400 text-xl filled-icon">verified_user</span>
                            </div>
                            <span className="text-slate-200 font-bold text-sm tracking-wide uppercase">Secure Access</span>
                        </div>
                        <div className="w-px h-8 bg-white/10"></div>
                        <div className="flex items-center gap-3">
                            <div className="bg-teal-500/20 p-2 rounded-lg">
                                <span className="material-symbols-outlined text-teal-400 text-xl filled-icon">speed</span>
                            </div>
                            <span className="text-slate-200 font-bold text-sm tracking-wide uppercase">Unified Hub</span>
                        </div>
                    </div>
                </motion.div>

                {/* Right Form Area */}
                <motion.div 
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                    className="w-full max-w-[440px] shrink-0"
                >
                    <div className="bg-slate-900/60 backdrop-blur-xl border border-white/10 p-8 md:p-10 rounded-[2.5rem] shadow-2xl shadow-black/60 relative overflow-hidden group">
                        {/* Decorative glass reflection */}
                        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-teal-400/50 to-transparent opacity-50 group-hover:opacity-100 transition-opacity duration-700"></div>
                        
                        <div className="md:hidden flex items-center justify-center gap-3 mb-8">
                            <div className="w-10 h-10 bg-teal-500 rounded-xl flex items-center justify-center">
                                <span className="material-symbols-outlined text-[24px] text-white">architecture</span>
                            </div>
                            <span className="text-xl font-black tracking-tight text-white uppercase">Skill Nest</span>
                        </div>

                        <header className="mb-10 text-center md:text-left text-white">
                            <h2 className="text-3xl font-black tracking-tight mb-2">Sign In</h2>
                            <p className="text-slate-300 font-medium text-sm">Welcome back to your curated path.</p>
                            {error && <p className="mt-4 text-rose-300 font-bold bg-rose-500/20 px-4 py-3 rounded-xl border border-rose-500/30 text-sm backdrop-blur-md">{error}</p>}
                        </header>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div className="space-y-2 relative">
                                <label className="text-[11px] font-black text-slate-300 uppercase tracking-widest ml-1">Email Address</label>
                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-300 text-[20px] pointer-events-none">mail</span>
                                    <input
                                        type="email"
                                        name="email"
                                        placeholder="john@example.com"
                                        value={formData.email}
                                        onChange={handleChange}
                                        className="w-full pl-12 pr-6 py-4 bg-black/20 border border-white/10 hover:border-white/20 focus:border-teal-500/50 focus:bg-white/5 rounded-2xl text-white font-semibold focus:ring-4 focus:ring-teal-500/10 transition-all placeholder:text-slate-300/70 outline-none"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2 relative">
                                <label className="text-[11px] font-black text-slate-300 uppercase tracking-widest ml-1">Password</label>
                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 material-symbols-outlined text-slate-300 text-[20px] pointer-events-none">lock</span>
                                    <input
                                        type="password"
                                        name="password"
                                        placeholder="••••••••"
                                        value={formData.password}
                                        onChange={handleChange}
                                        className="w-full pl-12 pr-6 py-4 bg-black/20 border border-white/10 hover:border-white/20 focus:border-teal-500/50 focus:bg-white/5 rounded-2xl text-white font-semibold focus:ring-4 focus:ring-teal-500/10 transition-all placeholder:text-slate-300/70 outline-none"
                                    />
                                </div>
                            </div>

                            <div className="flex items-center justify-between pt-1 pb-2">
                                <label className="flex items-center gap-3 cursor-pointer group/check">
                                    <div className="relative flex items-center">
                                        <input
                                            type="checkbox"
                                            name="rememberMe"
                                            checked={formData.rememberMe}
                                            onChange={handleChange}
                                            className="peer sr-only"
                                        />
                                        <div className="w-5 h-5 border-[1.5px] border-slate-500 rounded-[6px] group-hover/check:border-teal-400 transition-colors peer-checked:bg-teal-500 peer-checked:border-teal-500 flex items-center justify-center">
                                            <span className="material-symbols-outlined text-[14px] text-white opacity-0 scale-50 peer-checked:opacity-100 peer-checked:scale-100 transition-all duration-200">check</span>
                                        </div>
                                    </div>
                                    <span className="text-sm font-bold text-slate-300 group-hover/check:text-white transition-colors">Stay logged in</span>
                                </label>
                                <button type="button" className="text-sm font-bold text-teal-400 hover:text-teal-300 transition-colors">
                                    Forgot Password?
                                </button>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-4 bg-teal-500 text-slate-900 rounded-2xl text-[14px] font-black uppercase tracking-widest shadow-[0_0_20px_rgba(20,184,166,0.2)] hover:bg-teal-400 hover:shadow-[0_0_30px_rgba(20,184,166,0.4)] active:scale-[0.98] transition-all flex items-center justify-center gap-3 mt-6 disabled:opacity-70 border border-teal-400/50"
                            >
                                {loading ? 'Processing...' : 'Secure Login'}
                                <span className="material-symbols-outlined text-[20px]">login</span>
                            </button>
                        </form>

                        <div className="mt-8 rounded-[2rem] border border-white/10 bg-white/5 p-5">
                            <div className="flex items-start justify-between gap-4">
                                <div>
                                    <p className="text-[11px] font-black uppercase tracking-[0.24em] text-teal-300">Admin QR Sign-In</p>
                                    <p className="mt-2 text-sm text-slate-300">
                                        Prototype flow: generate a short-lived QR, scan it on your phone, and approve the browser login.
                                    </p>
                                </div>
                                <div className="rounded-xl bg-teal-400/15 p-2 text-teal-300">
                                    <span className="material-symbols-outlined text-[22px]">qr_code_2</span>
                                </div>
                            </div>

                            <button
                                type="button"
                                onClick={handleCreateQrSession}
                                disabled={qrLoading}
                                className="mt-5 w-full rounded-2xl border border-white/10 bg-white/10 px-5 py-3 text-[12px] font-black uppercase tracking-[0.2em] text-white transition-all hover:bg-white/15 disabled:opacity-60"
                            >
                                {qrLoading ? 'Generating QR...' : 'Generate Admin QR'}
                            </button>

                            {qrError && (
                                <p className="mt-4 rounded-xl border border-rose-400/20 bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-100">
                                    {qrError}
                                </p>
                            )}

                            {qrSession && (
                                <div className="mt-5 rounded-[1.75rem] border border-white/10 bg-slate-950/25 p-5">
                                    <div className="rounded-[1.5rem] bg-white p-4">
                                        <img src={qrImageUrl} alt="Admin QR login" className="mx-auto h-56 w-56 rounded-xl object-contain" />
                                    </div>
                                    <p className="mt-4 text-center text-sm font-bold text-white">{qrSession.adminName}</p>
                                    <p className="mt-1 text-center text-xs text-slate-300">{qrSession.email}</p>
                                    <p className="mt-4 text-center text-[11px] font-black uppercase tracking-[0.2em] text-teal-300">
                                        Waiting for phone approval...
                                    </p>
                                    <a
                                        href={qrSession.qrUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="mt-4 block text-center text-xs font-bold text-cyan-300 underline underline-offset-4"
                                    >
                                        Open approval page directly
                                    </a>
                                </div>
                            )}
                        </div>

                        <footer className="mt-8 text-center border-t border-white/10 pt-8">
                            <p className="text-slate-300 font-medium mb-4 text-sm">Don't have an access node?</p>
                            <Link to="/register" className="block w-full">
                                <button className="w-full py-4 bg-white/5 border border-white/10 text-white rounded-2xl text-[13px] font-black uppercase tracking-widest hover:bg-white/10 transition-all focus:ring-4 focus:ring-white/5 outline-none">
                                    Create Account
                                </button>
                            </Link>
                        </footer>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default Login;
