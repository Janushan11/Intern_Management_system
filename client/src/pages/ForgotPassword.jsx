import React, { useState } from 'react';
import { Mail, ArrowRight, Loader2, CheckCircle2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { forgotPassword } from '../services/api';
import { notifyError, notifySuccess } from '../utils/toast';

export default function ForgotPassword() {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [devResetCode, setDevResetCode] = useState('');

    const getErrorMessage = (error) =>
        error?.response?.status === 404 && !error?.response?.data?.message
            ? 'Forgot password API route not found. Restart the backend server and try again.'
            :
        error?.response?.data?.message ||
        error?.message ||
        'Failed to send reset link';

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!email) return notifyError('Please enter your email address');

        setLoading(true);
        try {
            const { data } = await forgotPassword({ email });
            notifySuccess(data.message || 'Verification code sent to your email');
            const fallbackCode = data?.devResetCode || '';
            setDevResetCode(fallbackCode);
            setIsSubmitted(true);
            setTimeout(() => {
                navigate('/reset-password', {
                    state: {
                        email,
                        devResetCode: fallbackCode,
                    },
                });
            }, 1200);
        } catch (error) {
            notifyError(getErrorMessage(error), 'Password recovery failed');
        } finally {
            setLoading(false);
        }
    };

    if (isSubmitted) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#0F172A] p-6 text-white font-manrope">
                <div className="w-full max-w-md text-center space-y-8 animate-in fade-in zoom-in duration-500">
                    <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-teal-500/10 border border-teal-500/20 shadow-[0_0_50px_-12px_rgba(45,212,191,0.5)]">
                        <CheckCircle2 className="h-10 w-10 text-teal-400" />
                    </div>
                    <div className="space-y-2">
                        <h1 className="text-3xl font-black tracking-tight uppercase italic">Link Dispatched</h1>
                        <p className="text-slate-400 font-medium">
                            If an account exists for <span className="text-teal-400">{email}</span>, you will receive a verification code shortly.
                        </p>
                        {devResetCode && (
                            <p className="text-xs text-amber-300 break-all">
                                Dev verification code: <span className="font-bold">{devResetCode}</span>
                            </p>
                        )}
                    </div>
                    <div className="pt-4">
                        <Link 
                            to="/login" 
                            className="inline-flex items-center gap-2 text-sm font-black uppercase tracking-widest text-teal-400 hover:text-teal-300 transition-colors group"
                        >
                            Return to Login
                            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-[#0F172A] p-6 text-white font-manrope selection:bg-teal-500/30">
            <div className="w-full max-w-md space-y-10 animate-in fade-in slide-in-from-bottom-8 duration-700">
                {/* Branding */}
                <div className="text-center space-y-2">
                    <Link to="/" className="inline-block">
                        <h2 className="text-4xl font-black tracking-tighter leading-none italic uppercase">
                            Skill <span className="text-teal-400">Nest</span>
                        </h2>
                    </Link>
                    <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500">
                        Recovery Terminal
                    </p>
                </div>

                <div className="bg-slate-900/50 border border-white/5 p-8 rounded-[2.5rem] shadow-2xl backdrop-blur-xl relative group">
                    {/* Decorative element */}
                    <div className="absolute top-0 right-0 w-32 h-32 bg-teal-500/5 rounded-full blur-3xl -mr-16 -mt-16 group-hover:scale-110 transition-transform duration-1000"></div>
                    
                    <div className="relative z-10 space-y-8">
                        <div className="space-y-1">
                            <h1 className="text-2xl font-black tracking-tight uppercase">Forgot Password?</h1>
                            <p className="text-xs font-bold text-slate-500 leading-relaxed uppercase tracking-tighter italic">
                                Secure protocol initiated. Enter your email to begin identity verification.
                            </p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Email Address</label>
                                <div className="relative group/input">
                                    <div className="absolute inset-y-0 left-5 flex items-center text-slate-500 transition-colors group-focus-within/input:text-teal-400">
                                        <Mail className="h-5 w-5" />
                                    </div>
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="johndoe@example.com"
                                        className="w-full bg-black/40 border-2 border-transparent rounded-2xl py-4 pl-14 pr-6 text-sm font-bold text-white placeholder:text-slate-700 focus:border-teal-500/20 focus:bg-black/60 outline-none transition-all"
                                        required
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-white text-black hover:bg-teal-400 transition-all duration-300 rounded-2xl py-4 text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 group disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_20px_40px_-12px_rgba(255,255,255,0.1)] active:scale-95"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                        Processing...
                                    </>
                                ) : (
                                    <>
                                        Send Reset Link
                                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                                    </>
                                )}
                            </button>
                        </form>

                        <div className="text-center pt-4">
                            <Link 
                                to="/login" 
                                className="text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-white transition-colors"
                            >
                                Back to Protocol Login
                            </Link>
                        </div>
                    </div>
                </div>

                <p className="text-center text-[9px] font-bold text-slate-600 uppercase tracking-[0.2em] italic">
                    Skill Nest Authentication Gateway v2.4
                </p>
            </div>
        </div>
    );
}
