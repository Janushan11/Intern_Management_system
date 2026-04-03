import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import LogoutModal from '../modals/LogoutModal';
import { resolveAssetUrl } from '../../services/api';

const RoleDashboardLayout = ({ title, badge, navItems, quickActions = [], children }) => {
    const location = useLocation();
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const [showLogoutModal, setShowLogoutModal] = useState(false);
    const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
    const profileDropdownRef = useRef(null);

    const activeItem = useMemo(
        () => navItems.find((item) => location.pathname === item.to) || navItems[0],
        [location.pathname, navItems],
    );

    const getLinkClass = (path) => {
        const isActive = location.pathname === path;
        return `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold transition-all ${
            isActive ? 'bg-white/12 text-white border border-white/10' : 'text-slate-400 hover:bg-white/6 hover:text-white'
        }`;
    };

    const handleLogout = () => {
        logout();
        setShowLogoutModal(false);
        setIsProfileDropdownOpen(false);
        navigate('/', { replace: true });
    };

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (!profileDropdownRef.current?.contains(event.target)) {
                setIsProfileDropdownOpen(false);
            }
        };

        const handleEscape = (event) => {
            if (event.key === 'Escape') {
                setIsProfileDropdownOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleEscape);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleEscape);
        };
    }, []);

    const displayName = user?.name || 'User';
    const displayRole =
        user?.role === 'hr'
            ? 'HR'
            : user?.role === 'admin'
                ? 'Admin'
                : user?.role === 'supervisor'
                    ? 'Supervisor'
                    : user?.role === 'intern'
                        ? 'Intern'
                        : 'User';
    const initials = String(displayName || 'U')
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part.charAt(0).toUpperCase())
        .join('') || 'U';
    const isHr = user?.role === 'hr';
    const profileMenuItems = isHr
        ? [{ to: '/hr/settings', label: 'HR Profile', icon: 'person' }]
        : [];

    return (
        <div className="flex min-h-screen bg-[#F8FAFC] overflow-x-hidden">
            <aside className="fixed left-0 top-0 flex h-full w-72 flex-col border-r border-white/5 bg-[#0F172A] text-slate-400 shadow-[20px_0_60px_-15px_rgba(0,0,0,0.3)]">
                <div className="p-10 pb-12">
                    <h1 className="flex flex-col gap-1 text-3xl font-black tracking-tighter text-white">
                        Skill Nest
                        <span className="text-[10px] font-black uppercase tracking-[0.3em] text-teal-400/80">{badge}</span>
                    </h1>
                </div>

                <nav className="flex-1 space-y-2 px-6">
                    {navItems.map((item) => (
                        <Link key={item.to} to={item.to} className={getLinkClass(item.to)}>
                            <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                            <span className="uppercase tracking-widest text-[11px]">{item.label}</span>
                        </Link>
                    ))}
                </nav>

                <div className="px-6 pb-8">
                    <button
                        onClick={() => setShowLogoutModal(true)}
                        className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-bold text-rose-400 transition-all hover:bg-rose-500/10"
                    >
                        <span className="material-symbols-outlined text-[20px]">logout</span>
                        <span className="uppercase tracking-widest text-[11px]">Sign out</span>
                    </button>
                </div>
            </aside>

            <LogoutModal
                isOpen={showLogoutModal}
                onClose={() => setShowLogoutModal(false)}
                onConfirm={handleLogout}
            />

            <div className="ml-72 flex min-h-screen w-[calc(100%-18rem)] flex-col">
                <header className="sticky top-0 z-30 flex h-24 items-center justify-between border-b border-slate-100 bg-white/80 px-10 backdrop-blur-xl">
                    <div>
                        <p className="text-[11px] font-black uppercase tracking-[0.25em] text-teal-600">{badge}</p>
                        <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-900">{activeItem?.pageTitle || title}</h1>
                    </div>

                    <div className="flex items-center gap-4">
                        {quickActions.map((action) => (
                            <Link
                                key={action.to}
                                to={action.to}
                                className="rounded-2xl border border-slate-200 bg-slate-50 px-5 py-3 text-[11px] font-black uppercase tracking-[0.2em] text-slate-700 transition-all hover:border-teal-200 hover:bg-teal-50 hover:text-teal-700"
                            >
                                {action.label}
                            </Link>
                        ))}
                        <div className="relative" ref={profileDropdownRef}>
                            <button
                                type="button"
                                onClick={() => setIsProfileDropdownOpen((current) => !current)}
                                className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-right shadow-sm transition-all hover:border-teal-200 hover:bg-teal-50/40"
                            >
                                <div>
                                    <p className="text-xs font-black uppercase tracking-tight text-slate-900">{displayName}</p>
                                    <p className="mt-1 text-[10px] font-black uppercase tracking-[0.22em] text-slate-400">{displayRole}</p>
                                </div>
                                <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 text-sm font-black uppercase tracking-[0.12em] text-slate-600">
                                    {user?.profilePicture ? (
                                        <img
                                            src={resolveAssetUrl(user.profilePicture)}
                                            alt={displayName}
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        initials
                                    )}
                                </div>
                                <span className={`material-symbols-outlined text-[18px] text-slate-400 transition-transform ${isProfileDropdownOpen ? 'rotate-180' : ''}`}>
                                    expand_more
                                </span>
                            </button>

                            {isProfileDropdownOpen && (
                                <div className="absolute right-0 top-[calc(100%+12px)] z-40 w-56 rounded-[28px] border border-slate-200 bg-white p-3 shadow-[0_20px_50px_rgba(15,23,42,0.12)]">
                                    {profileMenuItems.map((item) => (
                                        <Link
                                            key={item.to}
                                            to={item.to}
                                            onClick={() => setIsProfileDropdownOpen(false)}
                                            className="flex items-center gap-3 rounded-2xl px-4 py-3 text-[10px] font-black uppercase tracking-[0.18em] text-slate-700 transition-all hover:bg-teal-50 hover:text-teal-700"
                                        >
                                            <span className="material-symbols-outlined text-[18px]">{item.icon}</span>
                                            {item.label}
                                        </Link>
                                    ))}
                                    {profileMenuItems.length > 0 && <div className="my-2 h-px bg-slate-100" />}
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setIsProfileDropdownOpen(false);
                                            setShowLogoutModal(true);
                                        }}
                                        className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-[10px] font-black uppercase tracking-[0.18em] text-rose-500 transition-all hover:bg-rose-50"
                                    >
                                        <span className="material-symbols-outlined text-[18px]">logout</span>
                                        Sign Out
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                <main className="flex-1 px-10 py-10">{children}</main>
            </div>
        </div>
    );
};

export default RoleDashboardLayout;
