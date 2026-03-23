import React, { createContext, useContext } from 'react';
import { notifyByType } from '../../utils/toast';

const EngagementContext = createContext(null);

export const EngagementProvider = ({ children }) => {
    const showToast = (message, type = 'default', title) => notifyByType(message, type, title);

    return (
        <EngagementContext.Provider value={{ showToast }}>
            {children}
        </EngagementContext.Provider>
    );
};

export const useEngagement = () => {
    const context = useContext(EngagementContext);

    if (!context) {
        return {
            showToast: (message, type = 'default', title) => notifyByType(message, type, title),
        };
    }

    return context;
};
