import React from 'react';
import Header from './Header';
import Footer from './Footer';
import { useAuth } from '../../context/AuthContext';
import { useLocation } from 'react-router-dom';

const Layout = ({ children }) => {
    const { user } = useAuth();
    const location = useLocation();
    const isAdmin = user?.role?.toLowerCase() === 'admin';
    const isWideBuilderPage = location.pathname === '/cv-builder';
    const contentWrapperClass = isWideBuilderPage
        ? 'w-full max-w-none px-3 sm:px-5 lg:px-6 xl:px-8 2xl:px-10'
        : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8';

    if (isAdmin) {
        return (
            <div className="min-h-screen bg-gray-50/50">
                <main className="min-h-screen py-10">
                    <div className={contentWrapperClass}>
                        {children}
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className="flex flex-col min-h-screen bg-gray-50/50">
            <Header />
            <main className="flex-grow pt-32 pb-20">
                <div className={contentWrapperClass}>
                    {children}
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default Layout;
