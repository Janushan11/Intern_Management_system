import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import LogoutModal from '../modals/LogoutModal';

/** Demo / presentation order: Home → Profile → CV → Internships → Assessment → Supervisor → Diary → Feedback → Blogs */
const PUBLIC_NAV = [
    { to: '/', label: 'Home' },
    { to: '/about', label: 'About' },
    { to: '/blogs', label: 'Blogs' },
    { to: '/contact', label: 'Contact' },
];

const PROTECTED_NAV = [
    { to: '/internships', label: 'Internships' },
    { to: '/skill-assessment', label: 'Assessment' },
    { to: '/daily-diary', label: 'Diary' },
    { to: '/Intern-connect-supervisor', label: 'Supervisor' },
    { to: '/feedback', label: 'Feedback' },
];

const navClass = ({ isActive }) =>
    `px-2.5 py-2 rounded-md text-xs lg:text-sm font-medium transition-colors duration-200 whitespace-nowrap ${
        isActive ? 'bg-white/15 border-b-2 border-teal-300 text-white' : 'hover:bg-white/10 border-b-2 border-transparent hover:border-white/30'
    }`;

const Header = () => {
    const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
    const { user } = useAuth();

    const handleLogout = () => {
        setIsLogoutModalOpen(false);
        localStorage.removeItem('userInfo');
        window.location.href = '/login';
    };

    const currentNav = user ? [...PUBLIC_NAV, ...PROTECTED_NAV] : PUBLIC_NAV;

    return (
        <>
            <header className="bg-[#0F172A] border-b border-white/10 text-white shadow-lg w-full fixed top-0 left-0 right-0 z-50 transition-all duration-300" data-purpose="main-navigation-header">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center h-20">
                        {/* Section 1: BrandLogo */}
                        <div className="flex items-center flex-shrink-0 w-auto min-w-[200px] xl:w-[260px]" data-purpose="brand-identity">
                            <Link to="/" className="flex items-center">
                                <div className="bg-white/10 p-2 rounded-lg mr-3 border border-white/20">
                                    <svg className="h-8 w-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                                    </svg>
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-xl font-bold tracking-tight leading-none">SKILL NEST</span>
                                    <span className="text-[9px] uppercase tracking-widest opacity-80 font-medium leading-tight mt-1">Internship Management System</span>
                                </div>
                            </Link>
                        </div>

                        {/* Section 2: Navigation */}
                        <nav
                            className="hidden md:flex flex-1 justify-center items-center flex-wrap gap-x-1 gap-y-1 lg:gap-x-2 px-2"
                            data-purpose="main-intern-nav"
                        >
                            {currentNav.map(({ to, label }) => (
                                <NavLink key={to} to={to} end={to === '/'} className={navClass}>
                                    {label}
                                </NavLink>
                            ))}
                        </nav>

                        {/* Section 3: UserActions */}
                        <div className="flex items-center justify-end space-x-4 xl:space-x-6 w-auto xl:w-[260px] flex-shrink-0">
                            {user ? (
                                <>
                                    <button className="relative p-2 text-white/80 hover:text-white focus:outline-none transition-colors">
                                        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                                        </svg>
                                        <span className="absolute top-2.5 right-2.5 block h-2 w-2 rounded-full bg-red-500 ring-2 ring-[#0F172A]"></span>
                                    </button>

                                    <div className="relative profile-group py-4 flex items-center">
                                        <button className="flex items-center space-x-3 focus:outline-none" id="user-menu-button">
                                            <div className="text-right hidden xl:block">
                                                <p className="text-xs font-semibold">{user?.name || 'User'}</p>
                                                <p className="text-[10px] opacity-70 uppercase tracking-tighter">{user?.role || 'Intern'}</p>
                                            </div>
                                            <div className="w-10 h-10 rounded-full border-2 border-white/30 overflow-hidden bg-teal-500 flex items-center justify-center text-white text-lg font-bold">
                                                {user?.profilePicture ? (
                                                    <img alt={user.name} className="h-full w-full object-cover" src={`http://localhost:5000/${user.profilePicture}`} />
                                                ) : (
                                                    (user?.name || 'U').charAt(0).toUpperCase()
                                                )}
                                            </div>
                                            <svg className="h-4 w-4 opacity-50 transition-transform profile-group:rotate-180" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" clipRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"></path>
                                            </svg>
                                        </button>
                                        <div className="dropdown-content mt-2 w-48 rounded-xl bg-white animate-in fade-in slide-in-from-top-2 duration-200 py-1 shadow-2xl ring-1 ring-black ring-opacity-5 focus:outline-none transition-all">
                                            <Link className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 font-medium" to="/profile">My Profile</Link>
                                            {user?.role === 'admin' ? (
                                                <Link className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 font-medium" to="/admin/settings">Settings</Link>
                                            ) : (
                                                <Link className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 font-medium" to="/profile">Account</Link>
                                            )}
                                            <div className="border-t border-gray-100 my-1"></div>
                                            <button
                                                onClick={() => setIsLogoutModalOpen(true)}
                                                className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 font-bold"
                                            >
                                                Sign out
                                            </button>
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <div className="flex items-center gap-4">
                                    <Link to="/login" className="text-sm font-bold text-white hover:text-teal-400 transition-colors">Sign In</Link>
                                    <Link to="/register" className="px-5 py-2.5 bg-teal-500 hover:bg-teal-400 text-slate-900 font-bold rounded-xl shadow-lg shadow-teal-500/20 transition-all text-sm">
                                        Get Started
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </header>

            <LogoutModal
                isOpen={isLogoutModalOpen}
                onClose={() => setIsLogoutModalOpen(false)}
                onConfirm={handleLogout}
            />
        </>
    );
};

export default Header;
