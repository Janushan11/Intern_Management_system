<<<<<<< Updated upstream
import React, { createContext, useContext, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
=======
import React, { createContext, useContext } from 'react';
import { notifyByType } from '../../utils/toast';
>>>>>>> Stashed changes

const EngagementContext = createContext();

export const useEngagement = () => useContext(EngagementContext);

export const EngagementProvider = ({ children }) => {
<<<<<<< Updated upstream
    const [toasts, setToasts] = useState([]);

    const showToast = useCallback((message, type = 'success') => {
        const id = Date.now();
        setToasts(prev => [...prev, { id, message, type }]);
        setTimeout(() => {
            setToasts(prev => prev.filter(t => t.id !== id));
        }, 4000);
    }, []);
=======
    const showToast = (message, type = 'default', title) => notifyByType(message, type, title);
>>>>>>> Stashed changes

    return (
        <EngagementContext.Provider value={{ showToast }}>
            {children}
<<<<<<< Updated upstream
            <div className="fixed bottom-8 right-8 z-[999] flex flex-col gap-3 pointer-events-none">
                <AnimatePresence>
                    {toasts.map(toast => (
                        <motion.div
                            key={toast.id}
                            initial={{ opacity: 0, x: 20, scale: 0.9 }}
                            animate={{ opacity: 1, x: 0, scale: 1 }}
                            exit={{ opacity: 0, x: 20, scale: 0.9 }}
                            className={`pointer-events-auto min-w-[320px] p-4 rounded-2xl shadow-2xl border flex items-center gap-4 ${toast.type === 'success'
                                    ? 'bg-white border-teal-100'
                                    : toast.type === 'error'
                                        ? 'bg-white border-red-100'
                                        : 'bg-white border-slate-100'
                                }`}
                        >
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${toast.type === 'success' ? 'bg-teal-50 text-teal-600' :
                                    toast.type === 'error' ? 'bg-red-50 text-red-600' :
                                        'bg-slate-50 text-slate-600'
                                }`}>
                                <span className="material-symbols-outlined text-[20px] filled-icon">
                                    {toast.type === 'success' ? 'check_circle' :
                                        toast.type === 'error' ? 'error' : 'info'}
                                </span>
                            </div>
                            <div className="flex-1">
                                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-0.5">
                                    {toast.type === 'success' ? 'Operation Success' :
                                        toast.type === 'error' ? 'Critical Alert' : 'System Update'}
                                </p>
                                <p className="text-sm font-bold text-slate-800 tracking-tight">{toast.message}</p>
                            </div>
                            <button
                                onClick={() => setToasts(prev => prev.filter(t => t.id !== toast.id))}
                                className="text-slate-300 hover:text-slate-500 transition-colors"
                            >
                                <span className="material-symbols-outlined text-[18px]">close</span>
                            </button>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </EngagementContext.Provider>
    );
};
=======
        </EngagementContext.Provider>
    );
};

export const useEngagement = () => {
    const context = useContext(EngagementContext);
    if (!context) {
        // Safe fallback to avoid crashes if used outside provider
        return { showToast: (msg, type = 'default', title) => notifyByType(msg, type, title) };
    }
    return context;
};
>>>>>>> Stashed changes
