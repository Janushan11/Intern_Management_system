import { createContext, useContext, useEffect, useMemo } from 'react';
import { useAdminPreferences } from './AdminPreferencesContext';

const ThemeContext = createContext(null);

const getResolvedTheme = (theme) => {
    if (theme === 'system') {
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }

    return theme === 'dark' ? 'dark' : 'light';
};

export const ThemeProvider = ({ children }) => {
    const { preferences, savePreferences } = useAdminPreferences();
    const theme = preferences?.theme || 'light';
    const resolvedTheme = useMemo(() => getResolvedTheme(theme), [theme]);

    useEffect(() => {
        // Theme is now applied locally in AdminLayout.jsx using the .admin-shell class.
        // We no longer apply it to document.documentElement or document.body to ensure 
        // that public and intern pages remain unaffected by admin theme preferences.
    }, [resolvedTheme]);

    useEffect(() => {
        if (theme !== 'system') {
            return undefined;
        }

        const media = window.matchMedia('(prefers-color-scheme: dark)');
        const handleChange = () => {
            document.documentElement.dataset.adminTheme = getResolvedTheme('system');
            document.body.dataset.adminTheme = getResolvedTheme('system');
        };

        media.addEventListener?.('change', handleChange);
        return () => media.removeEventListener?.('change', handleChange);
    }, [theme]);

    const setTheme = (nextTheme) => savePreferences({ theme: nextTheme });

    return (
        <ThemeContext.Provider value={{ theme, resolvedTheme, setTheme }}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => useContext(ThemeContext);
