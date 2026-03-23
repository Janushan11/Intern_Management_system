import React, { useMemo, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import LogoutModal from '../modals/LogoutModal';
import { INTERN_DROPDOWN_NAV_ITEMS, INTERN_PRIMARY_NAV_ITEMS, PUBLIC_NAV_ITEMS } from './headerConfig';

const navClass = ({ isActive }) =>
    `rounded-md px-3 py-2 text-sm font-medium transition-colors ${
        isActive ? 'bg-white/15 text-white' : 'text-white/85 hover:bg-white/10 hover:text-white'
    }`;

const Header = () => {
    const navigate = useNavigate();
    const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
    const { user, logout } = useAuth();
    const role = user?.role?.toLowerCase();
    const isAdmin = role === 'admin';

    const navItems = useMemo(() => {
        if (role === 'intern') {
            return [
                ...INTERN_PRIMARY_NAV_ITEMS,
                ...INTERN_DROPDOWN_NAV_ITEMS.flatMap((group) => group.items),
            ];
        }

        return PUBLIC_NAV_ITEMS;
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
            <header className="modern-gradient-bg fixed left-0 right-0 top-0 z-50 border-b border-white/10 text-white shadow-lg">
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-4 sm:px-6 lg:px-8">
                    <Link to="/" className="flex items-center gap-3">
                        <div className="rounded-lg border border-white/20 bg-white/10 p-2">
                            <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                            </svg>
                        </div>
                        <div>
                            <p className="text-lg font-bold leading-none">Skill Nest</p>
                            <p className="text-[10px] uppercase tracking-[0.25em] text-white/70">Internship Management</p>
                        </div>
                    </Link>

                    <nav className="hidden flex-1 items-center justify-center gap-2 md:flex">
                        {navItems.map(({ to, label }) => (
                            <NavLink key={to} to={to} end={to === '/'} className={navClass}>
                                {label}
                            </NavLink>
                        ))}
                    </nav>

                    <div className="flex items-center gap-3">
                        {user ? (
                            <>
                                <Link to="/" className="hidden text-sm font-medium text-white/80 hover:text-white sm:block">
                                    {user.name || 'Account'}
                                </Link>
                                <button
                                    type="button"
                                    onClick={() => setIsLogoutModalOpen(true)}
                                    className="rounded-md border border-white/20 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-white/10"
                                >
                                    Sign out
                                </button>
                            </>
                        ) : (
                            <>
                                <Link to="/login" className="rounded-md px-3 py-2 text-sm font-medium text-white/85 transition-colors hover:bg-white/10 hover:text-white">
                                    Login
                                </Link>
                                <Link to="/register" className="rounded-md bg-white px-3 py-2 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-100">
                                    Register
                                </Link>
                            </>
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
