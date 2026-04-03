import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { getAdminFeatureFlags, getFeatureFlags, updateFeatureFlag } from '../services/api';
import { useAuth } from './AuthContext';

const DEFAULT_FLAGS = {
    blog_system: true,
    internship_posting: true,
    complaints_module: true,
    reports_module: true,
    notifications_module: true,
};

const FeatureFlagContext = createContext(null);

export const FeatureFlagProvider = ({ children }) => {
    const { user } = useAuth();
    const [flags, setFlags] = useState(DEFAULT_FLAGS);
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);

    const refreshFlags = async () => {
        setLoading(true);
        try {
            const request = user?.role === 'admin' ? getAdminFeatureFlags() : getFeatureFlags();
            const { data } = await request;
            const list = Array.isArray(data) ? data : [];
            const mapped = list.reduce((accumulator, item) => {
                accumulator[item.key] = item.enabled !== false;
                return accumulator;
            }, { ...DEFAULT_FLAGS });

            setFlags(mapped);
            setItems(list);
        } catch {
            setFlags(DEFAULT_FLAGS);
            setItems([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        refreshFlags();
    }, [user?.role]);

    const setFlag = async (key, enabled) => {
        const { data } = await updateFeatureFlag(key, { enabled });
        const nextFlags = { ...flags, [key]: data.enabled !== false };
        setFlags(nextFlags);
        setItems((current) =>
            current.map((item) => (item.key === key ? { ...item, enabled: data.enabled !== false } : item)),
        );
        return data;
    };

    const value = useMemo(() => ({
        flags,
        items,
        loading,
        refreshFlags,
        setFlag,
        isEnabled: (key) => flags[key] !== false,
    }), [flags, items, loading]);

    return <FeatureFlagContext.Provider value={value}>{children}</FeatureFlagContext.Provider>;
};

export const useFeatureFlags = () => useContext(FeatureFlagContext);
