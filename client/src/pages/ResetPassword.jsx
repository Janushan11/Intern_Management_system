import React, { useMemo, useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { Lock, ArrowRight, Loader2, CheckCircle2, ShieldCheck, Mail, KeyRound } from 'lucide-react';
import { verifyResetCode, resetPassword } from '../services/api';
import { notifyError, notifySuccess } from '../utils/toast';

export default function ResetPassword() {
    const location = useLocation();
    const navigate = useNavigate();
    const initialEmail = useMemo(() => location.state?.email || '', [location.state?.email]);
    const fallbackCode = useMemo(() => location.state?.devResetCode || '', [location.state?.devResetCode]);

    const [email, setEmail] = useState(initialEmail);
    const [code, setCode] = useState(fallbackCode);
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loadingVerify, setLoadingVerify] = useState(false);
    const [loadingReset, setLoadingReset] = useState(false);
    const [isCodeVerified, setIsCodeVerified] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    const handleVerifyCode = async (e) => {
        e.preventDefault();
        if (!email) return notifyError('Please enter your email address');
        if (!code) return notifyError('Please enter verification code');

        setLoadingVerify(true);
        try {
            await verifyResetCode({ email, code });
            setIsCodeVerified(true);
            notifySuccess('Verification successful. You can now set a new password.');
        } catch (error) {
            setIsCodeVerified(false);
            notifyError(error.response?.data?.message || 'Code verification failed');
        } finally {
            setLoadingVerify(false);
        }
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();
        if (!isCodeVerified) return notifyError('Please verify code first');
        if (!password) return notifyError('Please enter a new password');
        if (password !== confirmPassword) return notifyError('Passwords do not match');
        if (password.length < 6) return notifyError('Password must be at least 6 characters');

        setLoadingReset(true);
        try {
            await resetPassword({ email, code, password });
            notifySuccess('Password reset successful');
            setIsSuccess(true);
            setTimeout(() => navigate('/login'), 2500);
        } catch (error) {
            notifyError(error.response?.data?.message || 'Failed to reset password');
        } finally {
            setLoadingReset(false);
        }
    };

    if (isSuccess) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#0F172A] p-6 text-white font-manrope">
                <div className="w-full max-w-md text-center space-y-8">
                    <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-teal-500/10 border-2 border-teal-500/20">
                        <CheckCircle2 className="h-12 w-12 text-teal-400" />
                    </div>
                    <div className="space-y-4">
                        <h1 className="text-4xl font-black tracking-tight uppercase italic">Reset Complete</h1>
                        <p className="text-slate-400 font-medium">
                            Password updated successfully. Redirecting to login...
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-[#0F172A] p-6 text-white font-manrope selection:bg-teal-500/30">
            <div className="w-full max-w-md space-y-10">
                <div className="text-center space-y-3">
                    <Link to="/" className="inline-block">
                        <h2 className="text-4xl font-black tracking-tighter leading-none italic uppercase">
                            Skill <span className="text-teal-400">Nest</span>
                        </h2>
                    </Link>
                    <p className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-500">
                        OTP Password Reset
                    </p>
                </div>

                <div className="bg-slate-900/50 border border-white/5 p-10 rounded-[2.8rem] shadow-2xl backdrop-blur-3xl">
                    <div className="space-y-8">
                        <div className="flex items-center gap-4">
                            <div className="h-12 w-12 bg-white/5 rounded-2xl flex items-center justify-center border border-white/10">
                                <ShieldCheck className="h-6 w-6 text-teal-400" />
                            </div>
                            <div className="space-y-0.5">
                                <h1 className="text-xl font-black tracking-tight uppercase italic">Verify Code</h1>
                                <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest italic">
                                    Enter email code to continue
                                </p>
                            </div>
                        </div>

                        <form onSubmit={handleVerifyCode} className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400 ml-1">Email</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-5 flex items-center text-slate-500">
                                        <Mail className="h-5 w-5" />
                                    </div>
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="you@example.com"
                                        className="w-full bg-black/40 border-2 border-transparent rounded-2xl py-4.5 pl-14 pr-6 text-sm font-bold text-white placeholder:text-slate-700 focus:border-teal-500/20 focus:bg-black/60 outline-none"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400 ml-1">Verification Code</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-5 flex items-center text-slate-500">
                                        <KeyRound className="h-5 w-5" />
                                    </div>
                                    <input
                                        type="text"
                                        value={code}
                                        onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                        placeholder="6-digit code"
                                        className="w-full bg-black/40 border-2 border-transparent rounded-2xl py-4.5 pl-14 pr-6 text-sm font-bold text-white placeholder:text-slate-700 focus:border-teal-500/20 focus:bg-black/60 outline-none"
                                        required
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loadingVerify}
                                className="w-full bg-white text-black hover:bg-teal-400 transition-all duration-300 rounded-2xl py-3.5 text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loadingVerify ? (
                                    <>
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                        Verifying...
                                    </>
                                ) : (
                                    <>
                                        Verify Code
                                        <ArrowRight className="h-4 w-4" />
                                    </>
                                )}
                            </button>
                        </form>

                        <form onSubmit={handleResetPassword} className="space-y-5">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400 ml-1">New Password</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-5 flex items-center text-slate-500">
                                        <Lock className="h-5 w-5" />
                                    </div>
                                    <input
                                        type="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="New password"
                                        className="w-full bg-black/40 border-2 border-transparent rounded-2xl py-4.5 pl-14 pr-6 text-sm font-bold text-white placeholder:text-slate-700 focus:border-teal-500/20 focus:bg-black/60 outline-none"
                                        disabled={!isCodeVerified}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400 ml-1">Confirm Password</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-5 flex items-center text-slate-500">
                                        <Lock className="h-5 w-5" />
                                    </div>
                                    <input
                                        type="password"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        placeholder="Confirm password"
                                        className="w-full bg-black/40 border-2 border-transparent rounded-2xl py-4.5 pl-14 pr-6 text-sm font-bold text-white placeholder:text-slate-700 focus:border-teal-500/20 focus:bg-black/60 outline-none"
                                        disabled={!isCodeVerified}
                                        required
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={!isCodeVerified || loadingReset}
                                className="w-full bg-white text-black hover:bg-teal-400 transition-all duration-300 rounded-2xl py-4 text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loadingReset ? (
                                    <>
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                        Updating...
                                    </>
                                ) : (
                                    <>
                                        Update Password
                                        <ArrowRight className="h-4 w-4" />
                                    </>
                                )}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
