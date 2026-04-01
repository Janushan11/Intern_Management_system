import React, { createContext, useContext, useState } from 'react';
import { toast, Toaster } from 'sonner';

const EngagementContext = createContext();

export const EngagementProvider = ({ children }) => {
    const showToast = (message, type = 'default') => {
        if (type === 'success') toast.success(message);
        else if (type === 'error') toast.error(message);
        else if (type === 'info') toast.info(message);
        else toast(message);
    };

    return (
        <EngagementContext.Provider value={{ showToast }}>
            {children}
            <Toaster position="top-right" richColors />
        </EngagementContext.Provider>
    );
};

export const useEngagement = () => {
    const context = useContext(EngagementContext);
    if (!context) {
        // Safe fallback to avoid crashes if used outside provider
        return { showToast: (msg) => console.log('Engagement Toast:', msg) };
    }
    return context;
};
