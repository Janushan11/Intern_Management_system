import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Lock, ArrowRight, Loader2, CheckCircle2, ShieldCheck } from 'lucide-react';
import { resetPassword } from '../services/api';
import { notifyError, notifySuccess } from '../utils/toast';

export default function ResetPassword() {
    const { token } = useParams();
    const navigate = useNavigate();
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!password) return notifyError('Please enter a new password');
        if (password !== confirmPassword) return notifyError('Passwords do not match');
        if (password.length < 6) return notifyError('Password must be at least 6 characters');

        setLoading(true);
        try {
            await resetPassword(token, { password });
            notifySuccess('Password reset successful');
            setIsSuccess(true);
            setTimeout(() => navigate('/login'), 3000);
        } catch (error) {
            notifyError(error.response?.data?.message || 'Failed to reset password');
        } finally {
            setLoading(false);
        }
    };

    if (isSuccess) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#0F172A] p-6 text-white font-manrope">
                <div className="w-full max-w-md text-center space-y-8 animate-in fade-in zoom-in duration-500">
                    <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-teal-500/10 border-2 border-teal-500/20 shadow-[0_0_80px_-15px_rgba(45,212,191,0.6)]">
                        <CheckCircle2 className="h-12 w-12 text-teal-400" />
                    </div>
                    <div className="space-y-4">
                        <h1 className="text-4xl font-black tracking-tight uppercase italic text-white/95">Secure Reset Complete</h1>
                        <p className="text-slate-400 font-medium leading-relaxed">
                            Identity verification successful. Your password has been updated across the neural network. Redirecting to login terminal...
                        </p>
                    </div>
                    <div className="pt-6">
                        <div className="h-1 w-full bg-slate-800 rounded-full overflow-hidden">
                            <div className="h-full bg-teal-500 animate-progress origin-left"></div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-[#0F172A] p-6 text-white font-manrope selection:bg-teal-500/30">
            <div className="w-full max-w-md space-y-10 animate-in fade-in slide-in-from-bottom-8 duration-700">
                {/* Branding */}
                <div className="text-center space-y-3">
                    <Link to="/" className="inline-block relative group">
                        <h2 className="text-4xl font-black tracking-tighter leading-none italic uppercase group-hover:text-teal-400 transition-colors">
                            Skill <span className="text-teal-400 group-hover:text-white transition-colors">Nest</span>
                        </h2>
                        <div className="absolute -bottom-2 left-0 right-0 h-0.5 bg-teal-500/20 scale-x-0 group-hover:scale-x-100 transition-transform origin-center"></div>
                    </Link>
                    <p className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-500">
                        Protocol: Reset Required
                    </p>
                </div>

                <div className="bg-slate-900/50 border border-white/5 p-10 rounded-[2.8rem] shadow-2xl backdrop-blur-3xl relative group overflow-hidden">
                    {/* Decorative radial gradients */}
                    <div className="absolute top-0 right-0 w-48 h-48 bg-teal-500/10 rounded-full blur-3xl -mr-24 -mt-24 group-hover:scale-125 transition-transform duration-1000"></div>
                    <div className="absolute bottom-0 left-0 w-32 h-32 bg-slate-700/10 rounded-full blur-3xl -ml-16 -mb-16"></div>
                    
                    <div className="relative z-10 space-y-8">
                        <div className="flex items-center gap-4">
                            <div className="h-12 w-12 bg-white/5 rounded-2xl flex items-center justify-center border border-white/10">
                                <ShieldCheck className="h-6 w-6 text-teal-400" />
                            </div>
                            <div className="space-y-0.5">
                                <h1 className="text-xl font-black tracking-tight uppercase italic line-clamp-1">Set New Identity</h1>
                                <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest italic">Verification code verified</p>
                            </div>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-7">
                            <div className="space-y-5">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400 ml-1">New Password</label>
                                    <div className="relative group/input">
                                        <div className="absolute inset-y-0 left-5 flex items-center text-slate-500 transition-colors group-focus-within/input:text-teal-400">
                                            <Lock className="h-5 w-5" />
                                        </div>
                                        <input
                                            type="password"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            placeholder="••••••••"
                                            className="w-full bg-black/40 border-2 border-transparent rounded-2xl py-4.5 pl-14 pr-6 text-sm font-bold text-white placeholder:text-slate-700 focus:border-teal-500/20 focus:bg-black/60 outline-none transition-all shadow-inner"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400 ml-1">Confirm Protocol</label>
                                    <div className="relative group/input">
                                        <div className="absolute inset-y-0 left-5 flex items-center text-slate-500 transition-colors group-focus-within/input:text-teal-400">
                                            <Lock className="h-5 w-5" />
                                        </div>
                                        <input
                                            type="password"
                                            value={confirmPassword}
                                            onChange={(e) => setConfirmPassword(e.target.value)}
                                            placeholder="••••••••"
                                            className="w-full bg-black/40 border-2 border-transparent rounded-2xl py-4.5 pl-14 pr-6 text-sm font-bold text-white placeholder:text-slate-700 focus:border-teal-500/20 focus:bg-black/60 outline-none transition-all shadow-inner"
                                            required
                                        />
                                    </div>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-white text-black hover:bg-teal-400 transition-all duration-500 rounded-2xl py-4.5 text-xs font-black uppercase tracking-widest flex items-center justify-center gap-3 group disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_25px_50px_-15px_rgba(255,255,255,0.08)] active:translate-y-0.5 active:shadow-none"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="h-4 w-4 animate-spin text-black" />
                                        Encrypting...
                                    </>
                                ) : (
                                    <>
                                        Update Identity
                                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1.5" />
                                    </>
                                )}
                            </button>
                        </form>

                        <div className="text-center pt-2">
                            <p className="text-[9px] font-bold text-slate-600 uppercase tracking-widest italic leading-relaxed">
                                Security Tip: Use a blend of alphanumeric characters and special symbols for maximum cryptographic strength.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="flex justify-center">
                   <div className="px-6 py-2 bg-slate-900/40 border border-white/5 rounded-full backdrop-blur-sm">
                        <Link 
                            to="/login" 
                            className="text-[9px] font-black uppercase tracking-[0.25em] text-slate-500 hover:text-teal-400 transition-colors"
                        >
                            Abort Protocol & Return
                        </Link>
                   </div>
                </div>
            </div>
            
            <style dangerouslySetInnerHTML={{ __html: `
                @keyframes progress {
                    from { transform: scaleX(0); }
                    to { transform: scaleX(1); }
                }
                .animate-progress {
                    animation: progress 3s linear forwards;
                }
            `}} />
        </div>
    );
}
