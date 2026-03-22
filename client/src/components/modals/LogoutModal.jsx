import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const LogoutModal = ({ isOpen, onClose, onConfirm }) => {
    if (!isOpen) return null;

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
                    />

                    {/* Modal Content */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="relative w-full max-w-md bg-white rounded-[32px] shadow-2xl overflow-hidden border border-slate-100"
                    >
                        <div className="p-8 text-center">
                            <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
                                <span className="material-symbols-outlined text-[40px] filled-icon">logout</span>
                            </div>
                            
                            <h3 className="text-2xl font-black text-slate-800 mb-2 leading-tight">
                                Ready to Leave?
                            </h3>
                            <p className="text-slate-500 font-medium mb-8 leading-relaxed">
                                Are you sure you want to sign out? Your current session will be terminated.
                            </p>

                            <div className="flex flex-col sm:flex-row gap-3">
                                <button
                                    onClick={onConfirm}
                                    className="flex-1 py-4 bg-slate-900 text-white font-black rounded-2xl hover:bg-red-600 transition-all shadow-xl shadow-slate-200 uppercase tracking-widest text-xs"
                                >
                                    Yes, Log Me Out
                                </button>
                                <button
                                    onClick={onClose}
                                    className="flex-1 py-4 bg-slate-50 text-slate-400 font-black rounded-2xl hover:bg-slate-100 hover:text-slate-600 transition-all border border-slate-100 uppercase tracking-widest text-xs"
                                >
                                    Stay Logged In
                                </button>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default LogoutModal;
