import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import LogoutModal from '../modals/LogoutModal';
import NavDropdown from './NavDropdown';
import { HR_NAV_ITEMS, INTERN_DROPDOWN_NAV_ITEMS, INTERN_PRIMARY_NAV_ITEMS, PUBLIC_NAV_ITEMS, SUPERVISOR_NAV_ITEMS } from './headerConfig';
import { getMyApplications } from '../../services/api';
import { resolveAssetUrl } from '../../services/api';
import { notifyInfo, notifySuccess } from '../../utils/toast';

const navClass = ({ isActive }) =>
    `px-4 py-2 rounded-lg text-sm font-bold transition-all relative ${
        isActive 
            ? 'bg-white/15 text-white after:absolute after:bottom-0 after:left-1/2 after:-translate-x-1/2 after:w-5 after:h-0.5 after:bg-teal-400' 
            : 'text-white/80 hover:bg-white/5 hover:text-white'
    }`;

const Header = () => {
    const navigate = useNavigate();
    const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
    const [notificationsOpen, setNotificationsOpen] = useState(false);
    const [profileMenuOpen, setProfileMenuOpen] = useState(false);
    const [applicationNotifications, setApplicationNotifications] = useState([]);
    const profileMenuRef = useRef(null);
    const { user, logout } = useAuth();
    const role = user?.role?.toLowerCase();
    const isAdmin = role === 'admin';

    const navItems = useMemo(() => {
        if (role === 'intern') {
            return INTERN_PRIMARY_NAV_ITEMS;
        }
        if (role === 'supervisor') {
            return SUPERVISOR_NAV_ITEMS;
        }
        if (role === 'hr') {
            return HR_NAV_ITEMS;
        }
        return PUBLIC_NAV_ITEMS;
    }, [role]);

    const dropdowns = useMemo(() => {
        if (role === 'intern') {
            return INTERN_DROPDOWN_NAV_ITEMS;
        }
        return [];
    }, [role]);

    useEffect(() => {
        const loadApplicationNotifications = async () => {
            if (role !== 'intern') {
                setApplicationNotifications([]);
                return;
            }

            try {
                const { data } = await getMyApplications();
                const responses = (Array.isArray(data) ? data : [])
                    .filter((application) => application.hrResponseMessage)
                    .sort((a, b) => new Date(b.respondedAt || b.updatedAt || b.appliedAt || 0) - new Date(a.respondedAt || a.updatedAt || a.appliedAt || 0));

                const userId = user?.id || user?._id || 'intern';
                const seenKey = `skill_nest_seen_application_responses_${userId}`;
                const alertedKey = `skill_nest_alerted_application_responses_${userId}`;
                const seenIds = JSON.parse(localStorage.getItem(seenKey) || '[]');
                const alertedIds = JSON.parse(localStorage.getItem(alertedKey) || '[]');
                const nextNotifications = responses.map((application) => ({
                    ...application,
                    unread: !seenIds.includes(application._id),
                }));

                setApplicationNotifications(nextNotifications);

                const newlyAlertedIds = [];

                nextNotifications
                    .filter((application) => application.unread)
                    .filter((application) => !alertedIds.includes(application._id))
                    .slice(0, 2)
                    .forEach((application) => {
                        const message = application.hrResponseMessage;
                        const title =
                            application.status === 'accepted' || application.status === 'hired'
                                ? 'Application accepted'
                                : 'Application update';

                        if (application.status === 'accepted' || application.status === 'hired') {
                            notifySuccess(message, title);
                        } else {
                            notifyInfo(message, title);
                        }

                        newlyAlertedIds.push(application._id);
                    });

                if (newlyAlertedIds.length > 0) {
                    localStorage.setItem(alertedKey, JSON.stringify([...new Set([...alertedIds, ...newlyAlertedIds])]));
                }
            } catch (error) {
                setApplicationNotifications([]);
            }
        };

        loadApplicationNotifications();
    }, [role, user?.id, user?._id]);

    useEffect(() => {
        const handleOutsideClick = (event) => {
            if (!profileMenuRef.current) return;
            if (!profileMenuRef.current.contains(event.target)) {
                setProfileMenuOpen(false);
            }
        };

        document.addEventListener('mousedown', handleOutsideClick);
        return () => document.removeEventListener('mousedown', handleOutsideClick);
    }, []);

    const unreadNotifications = applicationNotifications.filter((notification) => notification.unread).length;

    const markNotificationsRead = () => {
        if (role !== 'intern') return;
        const userId = user?.id || user?._id || 'intern';
        const seenKey = `skill_nest_seen_application_responses_${userId}`;
        const ids = applicationNotifications.map((notification) => notification._id);
        localStorage.setItem(seenKey, JSON.stringify(ids));
        setApplicationNotifications((current) => current.map((notification) => ({ ...notification, unread: false })));
    };

    const handleLogout = () => {
        setIsLogoutModalOpen(false);
        logout();
        navigate('/', { replace: true });
    };

    const handleNotificationClick = () => {
        const nextOpen = !notificationsOpen;
        setNotificationsOpen(nextOpen);
        if (nextOpen) {
            markNotificationsRead();
        }
    };

    const handleProfileClick = () => {
        setProfileMenuOpen(false);
        navigate('/profile');
    };

    const handleSignOutClick = () => {
        setProfileMenuOpen(false);
        setIsLogoutModalOpen(true);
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
                            <span className="text-[9px] font-black uppercase tracking-[0.2em] text-teal-400/80 mt-1 opacity-80">Internship Platform</span>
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
                                <div className="relative">
                                <button onClick={handleNotificationClick} className="relative w-10 h-10 flex items-center justify-center rounded-xl hover:bg-white/5 transition-all text-white/70 hover:text-white group">
                                    <span className="material-symbols-outlined text-[24px]">notifications</span>
                                    {role === 'intern' && unreadNotifications > 0 && (
                                        <span className="absolute top-2.5 right-2.5 min-w-[10px] h-[10px] bg-red-500 rounded-full border-2 border-[#0F172A] shadow-sm"></span>
                                    )}
                                </button>
                                {notificationsOpen && role === 'intern' && (
                                    <div className="absolute right-0 top-14 w-[360px] rounded-2xl border border-white/10 bg-[#111B31] p-4 shadow-[0_20px_50px_rgba(0,0,0,0.35)]">
                                        <div className="flex items-center justify-between gap-3">
                                            <div>
                                                <p className="text-[11px] font-black uppercase tracking-[0.18em] text-teal-300">Updates</p>
                                                <h3 className="mt-1 text-lg font-black text-white">Application Messages</h3>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => navigate('/profile')}
                                                className="rounded-xl border border-white/10 px-3 py-2 text-[10px] font-black uppercase tracking-[0.14em] text-white/80 transition hover:border-teal-300 hover:text-teal-300"
                                            >
                                                Open Profile
                                            </button>
                                        </div>

                                        <div className="mt-4 space-y-3 max-h-[320px] overflow-y-auto pr-1">
                                            {applicationNotifications.length === 0 ? (
                                                <div className="rounded-2xl bg-white/5 px-4 py-6 text-center text-sm font-medium text-white/60">
                                                    No application messages yet.
                                                </div>
                                            ) : (
                                                applicationNotifications.map((notification) => (
                                                    <button
                                                        key={notification._id}
                                                        type="button"
                                                        onClick={() => {
                                                            setNotificationsOpen(false);
                                                            navigate('/profile');
                                                        }}
                                                        className={`w-full rounded-2xl border px-4 py-4 text-left transition ${
                                                            notification.unread
                                                                ? 'border-teal-400/30 bg-teal-400/10'
                                                                : 'border-white/10 bg-white/5 hover:bg-white/10'
                                                        }`}
                                                    >
                                                        <div className="flex items-start justify-between gap-3">
                                                            <div>
                                                                <p className="text-sm font-black text-white">
                                                                    {notification.jobTitle || notification.internshipTitle}
                                                                </p>
                                                                <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.16em] text-teal-300">
                                                                    {notification.companyName || 'Skill Nest'}
                                                                </p>
                                                            </div>
                                                            <span className={`rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-[0.14em] ${
                                                                notification.status === 'accepted' || notification.status === 'hired'
                                                                    ? 'bg-emerald-400/15 text-emerald-300'
                                                                    : 'bg-rose-400/15 text-rose-300'
                                                            }`}>
                                                                {notification.status}
                                                            </span>
                                                        </div>
                                                        <p className="mt-3 line-clamp-3 text-sm leading-6 text-white/75">
                                                            {notification.hrResponseMessage}
                                                        </p>
                                                    </button>
                                                ))
                                            )}
                                        </div>
                                    </div>
                                )}
                                </div>

                                {/* Profile & Name */}
                                <div ref={profileMenuRef} className="relative pl-6 border-l border-white/10">
                                    <button
                                        type="button"
                                        data-testid="profile-menu-button"
                                        onClick={() => setProfileMenuOpen((current) => !current)}
                                        className="flex items-center gap-4 group cursor-pointer"
                                    >
                                        <div className="text-right hidden sm:block">
                                            <p className="text-[13px] font-black leading-none tracking-tight group-hover:text-teal-400 transition-colors capitalize">{user.name}</p>
                                            <p className="text-[10px] font-black uppercase tracking-widest text-white/40 mt-1.5">{user.role}</p>
                                        </div>
                                        <div className="w-10 h-10 rounded-xl bg-teal-500 flex items-center justify-center text-[15px] font-black text-[#0F172A] shadow-[0_0_15px_rgba(20,184,166,0.3)] group-hover:scale-105 transition-transform overflow-hidden">
                                            {user.profilePicture ? (
                                                <img
                                                    src={resolveAssetUrl(user.profilePicture)}
                                                    alt={user.name || 'Profile'}
                                                    className="h-full w-full object-cover"
                                                />
                                            ) : (
                                                user.name?.charAt(0).toUpperCase()
                                            )}
                                        </div>
                                        <span className="material-symbols-outlined text-white/30 text-[18px]">expand_more</span>
                                    </button>

                                    {profileMenuOpen && (
                                        <div className="absolute right-0 top-14 w-44 rounded-xl border border-white/10 bg-[#111B31] p-1.5 shadow-[0_16px_40px_rgba(0,0,0,0.35)]">
                                            <button
                                                type="button"
                                                onClick={handleProfileClick}
                                                className="w-full rounded-lg px-3 py-2 text-left text-sm font-bold text-white/90 hover:bg-white/10"
                                            >
                                                Profile
                                            </button>
                                            <button
                                                type="button"
                                                onClick={handleSignOutClick}
                                                className="w-full rounded-lg px-3 py-2 text-left text-sm font-bold text-rose-300 hover:bg-rose-400/10"
                                            >
                                                Sign Out
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="flex items-center gap-4">
                                <Link to="/login" className="px-6 py-2.5 text-sm font-bold text-white/80 hover:text-white transition-all">
                                    Log In
                                </Link>
                                <Link to="/register" className="bg-white text-[#0F172A] px-6 py-2.5 rounded-xl text-sm font-black uppercase tracking-widest hover:bg-teal-400 transition-all shadow-lg shadow-black/20 active:scale-95">
                                    Sign Up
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
