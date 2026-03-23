import React, { useMemo, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import LogoutModal from '../modals/LogoutModal';
import NavDropdown from './NavDropdown';
import { INTERN_DROPDOWN_NAV_ITEMS, INTERN_PRIMARY_NAV_ITEMS, PUBLIC_NAV_ITEMS } from './headerConfig';

const navClass = ({ isActive }) =>
    `px-4 py-2 rounded-lg text-sm font-bold transition-all relative ${
        isActive 
            ? 'bg-white/15 text-white after:absolute after:bottom-0 after:left-1/2 after:-translate-x-1/2 after:w-5 after:h-0.5 after:bg-teal-400' 
            : 'text-white/80 hover:bg-white/5 hover:text-white'
    }`;

const Header = () => {
    const navigate = useNavigate();
    const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
    const { user, logout } = useAuth();
    const role = user?.role?.toLowerCase();
    const isAdmin = role === 'admin';

    const navItems = useMemo(() => {
        if (role === 'intern') {
            return INTERN_PRIMARY_NAV_ITEMS;
        }
        return PUBLIC_NAV_ITEMS;
    }, [role]);

    const dropdowns = useMemo(() => {
        if (role === 'intern') {
            return INTERN_DROPDOWN_NAV_ITEMS;
        }
        return [];
    }, [role]);

    const handleLogout = () => {
        setIsLogoutModalOpen(false);
        logout();
        navigate('/', { replace: true });
    };

    if (isAdmin) {
        return null;
    }

    return (
        <>
            <header className="bg-[#0F172A] fixed left-0 right-0 top-0 z-50 border-b border-white/5 text-white shadow-[0_4px_30px_rgba(0,0,0,0.3)]">
                <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-8 py-3.5">
                    {/* Logo Section */}
                    <Link to="/" className="flex items-center gap-3.5 group shrink-0">
                        <div className="rounded-xl border border-white/10 bg-white/5 p-2 group-hover:bg-white/10 transition-colors shadow-inner">
                            <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                            </svg>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-xl font-black leading-none tracking-tight">SKILL NEST</span>
                            <span className="text-[9px] font-black uppercase tracking-[0.2em] text-teal-400/80 mt-1 opacity-80">Internship Management System</span>
                        </div>
                    </Link>

                    {/* Central Navigation */}
                    <nav className="hidden flex-1 items-center justify-center gap-1.5 md:flex px-10">
                        {navItems.map(({ to, label }) => (
                            <NavLink key={to} to={to} end={to === '/'} className={navClass}>
                                {label}
                            </NavLink>
                        ))}
                        {dropdowns.map((dropdown, idx) => (
                            <NavDropdown key={idx} label={dropdown.label} items={dropdown.items} />
                        ))}
                    </nav>

                    {/* Right Action Section */}
                    <div className="flex items-center gap-6 shrink-0">
                        {user ? (
                            <div className="flex items-center gap-6">
                                {/* Notifications */}
                                <button className="relative w-10 h-10 flex items-center justify-center rounded-xl hover:bg-white/5 transition-all text-white/70 hover:text-white group">
                                    <span className="material-symbols-outlined text-[24px]">notifications</span>
                                    <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-[#0F172A] shadow-sm"></span>
                                </button>

                                {/* Profile & Name */}
                                <div className="flex items-center gap-4 pl-6 border-l border-white/10 group cursor-pointer" onClick={() => setIsLogoutModalOpen(true)}>
                                    <div className="text-right hidden sm:block">
                                        <p className="text-[13px] font-black leading-none tracking-tight group-hover:text-teal-400 transition-colors capitalize">{user.name}</p>
                                        <p className="text-[10px] font-black uppercase tracking-widest text-white/40 mt-1.5">{user.role}</p>
                                    </div>
                                    <div className="w-10 h-10 rounded-xl bg-teal-500 flex items-center justify-center text-[15px] font-black text-[#0F172A] shadow-[0_0_15px_rgba(20,184,166,0.3)] group-hover:scale-105 transition-transform">
                                        {user.name?.charAt(0).toUpperCase()}
                                    </div>
                                    <span className="material-symbols-outlined text-white/30 text-[18px]">expand_more</span>
                                </div>
                            </div>
                        ) : (
                            <div className="flex items-center gap-4">
                                <Link to="/login" className="px-6 py-2.5 text-sm font-bold text-white/80 hover:text-white transition-all">
                                    Login
                                </Link>
                                <Link to="/register" className="bg-white text-[#0F172A] px-6 py-2.5 rounded-xl text-sm font-black uppercase tracking-widest hover:bg-teal-400 transition-all shadow-lg shadow-black/20 active:scale-95">
                                    Register
                                </Link>
                            </div>
                        )}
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
