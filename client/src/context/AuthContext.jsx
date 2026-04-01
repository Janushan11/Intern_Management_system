import { createContext, useContext, useState, useEffect } from 'react';
import { setApiToken } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);
    const [storageKey, setStorageKey] = useState('userInfo');

    useEffect(() => {
        // Try to restore session based on role-specific key only
        // This prevents session bleeding between intern/supervisor
        const tryRestoreSession = () => {
            const internData = localStorage.getItem('userInfo_intern');
            const supervisorData = localStorage.getItem('userInfo_supervisor');
            const defaultData = localStorage.getItem('userInfo');
            
            if (internData) {
                const parsed = JSON.parse(internData);
                setUser(parsed);
                setToken(parsed.token);
                setStorageKey('userInfo_intern');
                setApiToken(parsed.token, parsed.email, parsed.role);
                console.log('AuthContext - Restored INTERN session:', parsed.email);
            } else if (supervisorData) {
                const parsed = JSON.parse(supervisorData);
                setUser(parsed);
                setToken(parsed.token);
                setStorageKey('userInfo_supervisor');
                setApiToken(parsed.token, parsed.email, parsed.role);
                console.log('AuthContext - Restored SUPERVISOR session:', parsed.email);
            } else if (defaultData) {
                const parsed = JSON.parse(defaultData);
                setUser(parsed);
                setToken(parsed.token);
                setStorageKey('userInfo');
                setApiToken(parsed.token, parsed.email, parsed.role);
                console.log('AuthContext - Restored legacy session:', parsed.email);
            }
            
            setLoading(false);
        };
        
        tryRestoreSession();
    }, []);

    const login = (userData) => {
        // Use role-specific storage key to prevent cross-user contamination
        const role = userData.role || 'user';
        const key = `userInfo_${role}`;
        
        // Store user data
        localStorage.setItem(key, JSON.stringify(userData));
        
        setUser(userData);
        setToken(userData.token);
        setStorageKey(key);
        // Set API token - per tab, not shared via localStorage
        setApiToken(userData.token, userData.email, userData.role);
        console.log('AuthContext - Logged in user:', userData.email, 'Role:', role, 'Key:', key);
    };

    const logout = () => {
        // Clear current user's session
        if (storageKey) {
            localStorage.removeItem(storageKey);
        }
        localStorage.removeItem('userInfo'); // Also clear legacy
        setUser(null);
        setToken(null);
        // Clear API token for this tab
        setApiToken(null, null, null);
        console.log('AuthContext - Logged out user');
    };

    const updateUser = (updatedData) => {
        const newData = { ...user, ...updatedData };
        const key = storageKey || 'userInfo';
        localStorage.setItem(key, JSON.stringify(newData));
        setUser(newData);
    };

    return (
        <AuthContext.Provider value={{ user, token, login, logout, updateUser, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
