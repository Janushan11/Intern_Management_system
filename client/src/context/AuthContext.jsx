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
        localStorage.setItem('userInfo', JSON.stringify(userData));
        setUser(userData);
        setToken(userData.token);
    };

    const logout = () => {
        localStorage.removeItem('userInfo');
        setUser(null);
        setToken(null);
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
