import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Building2, Eye, EyeOff, CheckCircle2, X } from 'lucide-react';
import { updateSupervisorOnboarding } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { notifySuccess, notifyError } from '../../utils/toast';

const SupervisorOnboardingModal = ({ isOpen, onClose }) => {
    const { user, updateUser } = useAuth();
    const [organization, setOrganization] = useState(user?.organization || '');
    const [isVisible, setIsVisible] = useState(true);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!organization.trim()) {
            notifyError('Please enter your company name');
            return;
        }

        setLoading(true);
        try {
            const { data } = await updateSupervisorOnboarding({
                organization: organization.trim(),
                isVisibleToEmployees: isVisible
            });
            
            updateUser({
                organization: data.user.organization,
                isVisibleToEmployees: data.user.isVisibleToEmployees,
                isFirstLogin: false
            });

            notifySuccess('Profile updated successfully!', 'Welcome aboard');
            onClose();
        } catch (error) {
            notifyError(error.response?.data?.message || 'Failed to update profile');
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 20 }}
                    className="relative w-full max-w-lg bg-white rounded-[2.5rem] shadow-2xl shadow-slate-900/20 overflow-hidden"
                >
                    {/* Decorative Background */}
                    <div className="absolute top-0 right-0 w-32 h-32 bg-teal-50 rounded-full -mr-16 -mt-16 z-0" />
                    
                    <div className="relative z-10 p-8 md:p-10">
                        <header className="mb-8 text-center">
                            <div className="inline-flex items-center justify-center w-16 h-16 mb-6 bg-teal-50 rounded-2xl">
                                <Building2 className="w-8 h-8 text-teal-600" />
                            </div>
                            <h2 className="text-3xl font-black tracking-tight text-slate-900 uppercase italic">
                                Welcome to <span className="text-teal-500">Skill Nest.</span>
                            </h2>
                            <p className="mt-2 text-slate-500 font-medium">
                                Let's set up your supervisor profile to help your employees find you.
                            </p>
                        </header>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">
                                    Where do you work?
                                </label>
                                <div className="relative">
                                    <input
                                        type="text"
                                        placeholder="e.g. Google, Meta, local agency..."
                                        value={organization}
                                        onChange={(e) => setOrganization(e.target.value)}
                                        className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl text-slate-900 font-bold focus:border-teal-500/50 focus:bg-white transition-all outline-none placeholder:text-slate-300"
                                    />
                                </div>
                            </div>

                            <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100 transition-all hover:border-teal-200">
                                <div className="flex items-center justify-between gap-4">
                                    <div className="flex-1">
                                        <h4 className="text-sm font-black uppercase text-slate-900 flex items-center gap-2">
                                            {isVisible ? <Eye className="w-4 h-4 text-teal-500" /> : <EyeOff className="w-4 h-4 text-slate-400" />}
                                            Visibility Status
                                        </h4>
                                        <p className="mt-1 text-xs font-medium text-slate-500 leading-relaxed">
                                            Allow employees of <span className="font-bold text-slate-700">{organization || 'your company'}</span> to find you in the available supervisor list.
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setIsVisible(!isVisible)}
                                        className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors focus:outline-none ${isVisible ? 'bg-teal-500' : 'bg-slate-300'}`}
                                    >
                                        <span
                                            className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${isVisible ? 'translate-x-6' : 'translate-x-1'}`}
                                        />
                                    </button>
                                </div>
                            </div>

                            <div className="flex flex-col gap-3 pt-4">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full py-4 bg-slate-900 text-white rounded-2xl text-[14px] font-black uppercase tracking-widest shadow-xl shadow-slate-900/20 hover:bg-slate-800 active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-70"
                                >
                                    {loading ? 'Saving...' : 'Confirm Details'}
                                    <CheckCircle2 className="w-5 h-5" />
                                </button>
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="w-full py-4 text-slate-400 font-bold text-sm hover:text-slate-600 transition-colors"
                                >
                                    Remind me later
                                </button>
                            </div>
                        </form>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default SupervisorOnboardingModal;
