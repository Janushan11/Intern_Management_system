import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const stored = localStorage.getItem('userInfo');
        if (stored) {
            const parsed = JSON.parse(stored);
            setUser(parsed);
            setToken(parsed.token);
        }
        setLoading(false);
    }, []);

    const login = (userData) => {
        // Clear all old authentication data to prevent cross-user contamination
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        localStorage.removeItem('userInfo');
        
        // Set new user data
        localStorage.setItem('userInfo', JSON.stringify(userData));
        setUser(userData);
        setToken(userData.token);
        console.log('AuthContext - Logged in user:', userData.email);
    };

    const logout = () => {
        // Clear all authentication data
        localStorage.removeItem('userInfo');
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        setUser(null);
        setToken(null);
        console.log('AuthContext - Logged out user');
    };

    const updateUser = (updatedData) => {
        const newData = { ...user, ...updatedData };
        localStorage.setItem('userInfo', JSON.stringify(newData));
        setUser(newData);
    };

    return (
        <AuthContext.Provider value={{ user, token, login, logout, updateUser, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
