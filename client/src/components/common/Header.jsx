<<<<<<< Updated upstream
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import LogoutModal from '../modals/LogoutModal';
=======
import React, { useMemo, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import LogoutModal from '../modals/LogoutModal';
import { INTERN_DROPDOWN_NAV_ITEMS, INTERN_PRIMARY_NAV_ITEMS, PUBLIC_NAV_ITEMS } from './headerConfig';

const navClass = ({ isActive }) =>
    `px-2.5 py-2 rounded-md text-xs lg:text-sm font-medium transition-colors duration-200 whitespace-nowrap ${
        isActive ? 'bg-white/15 border-b-2 border-teal-300 text-white' : 'hover:bg-white/10 border-b-2 border-transparent hover:border-white/30'
    }`;

const dropdownTriggerClass = (isActive) =>
    `px-2.5 py-2 rounded-md text-xs lg:text-sm font-medium transition-colors duration-200 whitespace-nowrap flex items-center gap-1.5 ${
        isActive ? 'bg-white/15 border-b-2 border-teal-300 text-white' : 'hover:bg-white/10 border-b-2 border-transparent hover:border-white/30'
    }`;

const HeaderDropdown = ({ label, items, location }) => {
    const isActive = items.some((item) => location.pathname === item.to);

    return (
        <div className="relative group">
            <button type="button" className={dropdownTriggerClass(isActive)}>
                <span>{label}</span>
                <span className="material-symbols-outlined text-[16px]">expand_more</span>
            </button>
            <div className="absolute left-0 top-full mt-3 min-w-[210px] rounded-2xl bg-white py-2 shadow-2xl ring-1 ring-black/5 opacity-0 invisible translate-y-2 group-hover:visible group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 z-50">
                {items.map((item) => (
                    <NavLink
                        key={item.to}
                        to={item.to}
                        className={({ isActive: dropdownActive }) =>
                            `block px-4 py-3 text-sm font-semibold transition-colors ${
                                dropdownActive ? 'text-teal-600 bg-teal-50' : 'text-slate-700 hover:bg-slate-50'
                            }`
                        }
                    >
                        {item.label}
                    </NavLink>
                ))}
            </div>
        </div>
    );
};
>>>>>>> Stashed changes

const Header = () => {
    const navigate = useNavigate();
    const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
<<<<<<< Updated upstream
=======
    const { user, logout } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();
    const role = user?.role?.toLowerCase();

    const isAdmin = role === 'admin';
    const isIntern = role === 'intern';

    const navMode = useMemo(() => {
        if (isAdmin) return 'admin';
        if (isIntern) return 'intern';
        return 'guest';
    }, [isAdmin, isIntern]);
>>>>>>> Stashed changes

    const handleLogout = () => {
        // Clear session/local state logic here if needed
        setIsLogoutModalOpen(false);
<<<<<<< Updated upstream
        navigate('/'); // Redirect to homepage
    };

=======
        logout();
        navigate('/', { replace: true });
    };

    if (navMode === 'admin') {
        return null;
    }

>>>>>>> Stashed changes
    return (
        <>
            <header className="modern-gradient-bg text-white shadow-lg w-full fixed top-0 left-0 right-0 z-50 transition-all duration-300" data-purpose="main-navigation-header">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center h-20">
<<<<<<< Updated upstream
                        {/* Section 1: BrandLogo (Start) */}
                        <div className="flex items-center flex-shrink-0 w-[300px]" data-purpose="brand-identity">
                            <Link to="/" className="flex items-center">
=======
                        <div className="flex items-center flex-shrink-0 w-auto min-w-[200px] xl:w-[260px]" data-purpose="brand-identity">
                            <Link to={isIntern ? '/' : '/'} className="flex items-center">
>>>>>>> Stashed changes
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

<<<<<<< Updated upstream
                        {/* Section 2: Navigation (Center) */}
                        <nav className="hidden md:flex flex-1 justify-center space-x-4 lg:space-x-10" data-purpose="supervisor-nav-links">
                            <Link className="px-3 py-2 rounded-md text-sm font-medium hover:bg-white/10 transition-colors duration-200 border-b-2 border-transparent hover:border-blue-400" to="/">Dashboard</Link>
                            <Link className="px-3 py-2 rounded-md text-sm font-medium hover:bg-white/10 transition-colors duration-200" to="/cv-builder">CV Builder</Link>
                            <a className="px-3 py-2 rounded-md text-sm font-medium hover:bg-white/10 transition-colors duration-200" href="#">Intern Submissions</a>
                            <a className="px-3 py-2 rounded-md text-sm font-medium hover:bg-white/10 transition-colors duration-200" href="#">Attendance</a>
                            <a className="px-3 py-2 rounded-md text-sm font-medium hover:bg-white/10 transition-colors duration-200" href="#">Weekly Progress</a>
                            <Link className="px-3 py-2 rounded-md text-sm font-medium hover:bg-white/10 transition-colors duration-200" to="/admin/reports">Reports</Link>
                        </nav>

                        {/* Section 3: UserActions (End) */}
                        <div className="flex items-center justify-end space-x-6 w-[300px]" data-purpose="user-controls">
                            <button className="relative p-2 text-white/80 hover:text-white focus:outline-none transition-colors" data-purpose="notifications-trigger">
                                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                                </svg>
                                <span className="absolute top-2.5 right-2.5 block h-2 w-2 rounded-full bg-red-500 ring-2 ring-[#1b313a]"></span>
                            </button>

                            <div className="relative profile-group py-4 flex items-center" data-purpose="profile-dropdown-container">
                                <button className="flex items-center space-x-3 focus:outline-none" id="user-menu-button">
                                    <div className="text-right hidden xl:block">
                                        <p className="text-xs font-semibold">Alex Supervisor</p>
                                        <p className="text-[10px] opacity-70">Project Manager</p>
=======
                        <nav className="hidden md:flex flex-1 justify-center items-center flex-wrap gap-x-1 gap-y-1 lg:gap-x-2 px-2">
                            {navMode === 'guest' && PUBLIC_NAV_ITEMS.map(({ to, label }) => (
                                <NavLink key={to} to={to} end={to === '/'} className={navClass}>
                                    {label}
                                </NavLink>
                            ))}

                            {navMode === 'intern' && (
                                <>
                                    {INTERN_PRIMARY_NAV_ITEMS.map(({ to, label }) => (
                                        <NavLink key={to} to={to} end={to === '/'} className={navClass}>
                                            {label}
                                        </NavLink>
                                    ))}
                                    {INTERN_DROPDOWN_NAV_ITEMS.map((dropdown) => (
                                        <HeaderDropdown key={dropdown.label} label={dropdown.label} items={dropdown.items} location={location} />
                                    ))}
                                </>
                            )}
                        </nav>

                        <div className="flex items-center justify-end space-x-4 xl:space-x-6 w-auto xl:w-[260px] flex-shrink-0">
                            {isIntern ? (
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
                                                <p className="text-xs font-semibold">{user?.name || 'Intern'}</p>
                                                <p className="text-[10px] opacity-70 uppercase tracking-tighter">{user?.role || 'Intern'}</p>
                                            </div>
                                            <div className="w-10 h-10 rounded-full border-2 border-white/30 overflow-hidden bg-teal-500 flex items-center justify-center text-white text-lg font-bold">
                                                {user?.profilePicture ? (
                                                    <img alt={user.name} className="h-full w-full object-cover" src={`http://localhost:5000/${user.profilePicture}`} />
                                                ) : (
                                                    (user?.name || 'I').charAt(0).toUpperCase()
                                                )}
                                            </div>
                                            <svg className="h-4 w-4 opacity-50 transition-transform profile-group:rotate-180" fill="currentColor" viewBox="0 0 20 20">
                                                <path fillRule="evenodd" clipRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"></path>
                                            </svg>
                                        </button>
                                        <div className="dropdown-content mt-2 w-48 rounded-xl bg-white animate-in fade-in slide-in-from-top-2 duration-200 py-1 shadow-2xl ring-1 ring-black ring-opacity-5 focus:outline-none transition-all">
                                            <Link className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 font-medium" to="/profile">My Profile</Link>
                                            <Link className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 font-medium" to="/profile">Account</Link>
                                            <div className="border-t border-gray-100 my-1"></div>
                                            <button
                                                onClick={() => setIsLogoutModalOpen(true)}
                                                className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 font-bold"
                                            >
                                                Sign out
                                            </button>
                                        </div>
>>>>>>> Stashed changes
                                    </div>
                                    <img alt="Supervisor Profile" className="h-10 w-10 rounded-full border-2 border-white/30 object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAcC3pP6092pHS5u9k-AuZZUJ3h9EUUxOhhtF_--6QL5oad47rax7NPlWBEyse-ZIQYKJejc_4e-tS-oAG4EeGpFRz9HK8Kw4hDdT4ylCEgKKIeU_vk3VSVeIwmKQMyfwvmiijVzohnqkqAw1_qL8pOsdFrPWDmDs4ti53jAeM22tfZcSfGTd7JH5rcdlv-8MkpIWG_KMpcfV_4qCn0Chsf046ldhbqVBGMukYVtHS8yt-y1_Aq4DpRnkrmhSrVNfrn8xYorQoB1Sg" />
                                    <svg className="h-4 w-4 opacity-50 transition-transform profile-group:rotate-180" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" clipRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"></path>
                                    </svg>
                                </button>
                                <div className="dropdown-content mt-2 w-48 rounded-md bg-white py-1 shadow-2xl ring-1 ring-black ring-opacity-5 focus:outline-none transition-all">
                                    <a className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100" href="#">My Profile</a>
                                    <Link className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100" to="/admin/settings">Settings</Link>
                                    <div className="border-t border-gray-100"></div>
                                    <button
                                        onClick={() => setIsLogoutModalOpen(true)}
                                        className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100 font-semibold"
                                    >
                                        Sign out
                                    </button>
                                </div>
                            </div>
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

