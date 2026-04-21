import { createContext, useContext, useEffect, useState } from 'react';
import { useAuth } from './AuthContext';
import { getAdminPreferences, updateAdminPreferences } from '../services/api';
import { DEFAULT_ADMIN_PREFERENCES, normalizeAdminPreferences } from '../utils/adminPreferences';

const STORAGE_KEY = 'skill_nest_admin_preferences';
const AdminPreferencesContext = createContext(null);

const getStoredPreferences = () => {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        return stored ? normalizeAdminPreferences(JSON.parse(stored)) : DEFAULT_ADMIN_PREFERENCES;
    } catch {
        return DEFAULT_ADMIN_PREFERENCES;
    }
};

export const AdminPreferencesProvider = ({ children }) => {
    const { user, updateUser } = useAuth();
    const [preferences, setPreferences] = useState(getStoredPreferences);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (user?.role !== 'admin') {
            setPreferences(getStoredPreferences());
            return;
        }

        const localPreferenceSource = user?.adminPreferences || getStoredPreferences();
        setPreferences(normalizeAdminPreferences(localPreferenceSource));

        const loadPreferences = async () => {
            setLoading(true);
            try {
                const { data } = await getAdminPreferences();
                const normalized = normalizeAdminPreferences(data);
                localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
                setPreferences(normalized);
                updateUser({ adminPreferences: normalized });
            } catch {
                const fallback = normalizeAdminPreferences(localPreferenceSource);
                localStorage.setItem(STORAGE_KEY, JSON.stringify(fallback));
                setPreferences(fallback);
            } finally {
                setLoading(false);
            }
        };

        loadPreferences();
    }, [user?.role]);

    const savePreferences = async (nextPartial) => {
        const optimistic = normalizeAdminPreferences({
            ...preferences,
            ...nextPartial,
        });

        localStorage.setItem(STORAGE_KEY, JSON.stringify(optimistic));
        setPreferences(optimistic);

        if (user?.role !== 'admin') {
            return optimistic;
        }

        try {
            const { data } = await updateAdminPreferences(optimistic);
            const normalized = normalizeAdminPreferences(data);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
            setPreferences(normalized);
            updateUser({ adminPreferences: normalized });
            return normalized;
        } catch (error) {
            throw error;
        }
    };

    return (
        <AdminPreferencesContext.Provider value={{ preferences, savePreferences, loading }}>
            {children}
        </AdminPreferencesContext.Provider>
    );
};

export const useAdminPreferences = () => useContext(AdminPreferencesContext);
