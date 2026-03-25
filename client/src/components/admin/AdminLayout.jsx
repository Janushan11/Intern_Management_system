import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import LogoutModal from '../modals/LogoutModal';
import { useAuth } from '../../context/AuthContext';

const AdminLayout = ({ children }) => {
    const location = useLocation();
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const [showLogoutModal, setShowLogoutModal] = useState(false);
    const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [isSearchFocused, setIsSearchFocused] = useState(false);

    const searchResults = searchQuery.length > 2 ? [
        { label: 'Dashboard', path: '/admin', icon: 'dashboard' },
        { label: 'Users', path: '/admin/users', icon: 'group' },
        { label: 'Internships', path: '/admin/internships', icon: 'business_center' },
        { label: 'Blogs', path: '/admin/blogs', icon: 'feedback' },
        { label: 'Role Management', path: '/admin/roles', icon: 'shield_person' },
        { label: 'Logs', path: '/admin/logs', icon: 'receipt_long' },
        { label: 'Profile', path: '/admin/settings', icon: 'person' },
    ].filter(item => item.label.toLowerCase().includes(searchQuery.toLowerCase())) : [];

    const adminName = user?.name || 'Admin User';
    const adminRole = user?.role === 'admin' ? 'Admin' : (user?.role || 'Admin');
    const adminAvatar = user?.profilePicture
        || `https://ui-avatars.com/api/?name=${encodeURIComponent(adminName)}&background=0F172A&color=fff&bold=true`;

    const handleLogout = () => {
        logout();
        setShowLogoutModal(false);
        navigate('/', { replace: true });
    };

    const getNavLinkClass = (path) => {
        const isActive = location.pathname === path;
        return `group relative flex items-center gap-3 rounded-xl px-4 py-3 transition-all duration-300 ${isActive
            ? 'border border-white/10 bg-white/10 text-white shadow-sm'
            : 'text-slate-400 hover:bg-white/5 hover:text-white'
            }`;
    };

    const getNavIconClass = (path) => {
        const isActive = location.pathname === path;
        return `material-symbols-outlined transition-colors ${isActive ? 'filled-icon text-[#2DD4BF]' : 'text-slate-500 group-hover:text-white'
            }`;
    };

    return (
        <div className="relative flex min-h-screen overflow-x-hidden bg-[radial-gradient(circle_at_top_left,_rgba(45,212,191,0.08),_transparent_26%),radial-gradient(circle_at_top_right,_rgba(15,23,42,0.06),_transparent_28%),linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] font-manrope selection:bg-teal-100 selection:text-teal-900">
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="absolute left-72 top-0 h-72 w-72 rounded-full bg-teal-200/25 blur-3xl" />
                <div className="absolute bottom-10 right-10 h-80 w-80 rounded-full bg-slate-300/20 blur-3xl" />
            </div>

            <aside className="fixed left-0 top-0 z-50 flex h-full w-72 flex-col border-r border-white/5 bg-[#0F172A] text-slate-400 shadow-[20px_0_60px_-15px_rgba(0,0,0,0.3)]">
                <div className="p-10 pb-12">
                    <h1 className="flex flex-col gap-0 text-3xl font-black leading-[0.8] tracking-tighter text-white">
                        Skill Nest
                        <span className="mt-3 text-[10px] font-black uppercase tracking-[0.3em] text-teal-400 opacity-80">Admin Console</span>
                    </h1>
                </div>

                <nav className="custom-scrollbar flex flex-1 flex-col gap-2 overflow-y-auto px-6">
                    <Link className={getNavLinkClass('/admin')} to="/admin">
                        <span className={getNavIconClass('/admin')}>dashboard</span>
                        <span className="text-[11px] font-black uppercase tracking-widest">Dashboard</span>
                    </Link>
                    <Link className={getNavLinkClass('/admin/users')} to="/admin/users">
                        <span className={getNavIconClass('/admin/users')}>group</span>
                        <span className="text-[11px] font-black uppercase tracking-widest">Users</span>
                    </Link>
                    <Link className={getNavLinkClass('/admin/internships')} to="/admin/internships">
                        <span className={getNavIconClass('/admin/internships')}>business_center</span>
                        <span className="text-[11px] font-black uppercase tracking-widest">Internships</span>
                    </Link>
                    <Link className={getNavLinkClass('/admin/blogs')} to="/admin/blogs">
                        <span className={getNavIconClass('/admin/blogs')}>feedback</span>
                        <span className="text-[11px] font-black uppercase tracking-widest">Blogs</span>
                    </Link>
                    <Link className={getNavLinkClass('/admin/logs')} to="/admin/logs">
                        <span className={getNavIconClass('/admin/logs')}>receipt_long</span>
                        <span className="text-[11px] font-black uppercase tracking-widest">Logs</span>
                    </Link>
                    <Link className={getNavLinkClass('/admin/roles')} to="/admin/roles">
                        <span className={getNavIconClass('/admin/roles')}>shield_person</span>
                        <span className="text-[11px] font-black uppercase tracking-widest">Roles</span>
                    </Link>

                    <div className="mt-auto mb-6 space-y-2 px-0 pt-10">
                        <Link className={getNavLinkClass('/admin/settings')} to="/admin/settings">
                            <span className={getNavIconClass('/admin/settings')}>person</span>
                            <span className="text-[11px] font-black uppercase tracking-widest">Profile</span>
                        </Link>
                        <button onClick={() => setShowLogoutModal(true)} className="flex w-full items-center gap-4 rounded-2xl px-5 py-4 text-left text-[#F87171] transition-all hover:bg-red-500/10 group">
                            <span className="material-symbols-outlined text-[20px] text-inherit group-hover:filled-icon">logout</span>
                            <span className="text-[11px] font-black uppercase tracking-widest">Sign out</span>
                        </button>
                    </div>
                </nav>
            </aside>

            <LogoutModal
                isOpen={showLogoutModal}
                onClose={() => setShowLogoutModal(false)}
                onConfirm={handleLogout}
            />

            <header className="fixed top-0 right-0 z-40 flex h-28 w-[calc(100%-18rem)] items-center justify-between border-b border-white/60 bg-white/70 px-10 shadow-[0_14px_40px_rgba(15,23,42,0.05)] backdrop-blur-2xl supports-[backdrop-filter]:bg-white/55">
                <div className="flex flex-1 items-center gap-6">
                    <div className="hidden lg:flex flex-col">
                        <p className="text-[10px] font-black uppercase tracking-[0.32em] text-teal-600">Admin Area</p>
                        <div className="mt-2 h-px w-20 bg-gradient-to-r from-teal-500/60 to-transparent" />
                    </div>

                    <div className="relative flex w-full max-w-[460px] items-center group">
                        <span className="material-symbols-outlined absolute left-5 top-1/2 -translate-y-1/2 text-[20px] text-slate-400 transition-colors group-focus-within:text-teal-500">search</span>
                        <input
                            className="w-full rounded-[22px] border border-white/70 bg-slate-50/90 py-4 pl-14 pr-6 text-xs font-bold text-slate-700 placeholder:text-slate-400 shadow-[0_12px_28px_rgba(15,23,42,0.05)] outline-none transition-all focus:border-teal-200 focus:bg-white focus:ring-4 focus:ring-teal-500/10"
                            placeholder="Search pages, users, and logs..."
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onFocus={() => setIsSearchFocused(true)}
                            onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
                        />

                        {isSearchFocused && searchQuery.length > 0 && (
                            <div className="absolute top-full left-0 z-50 mt-4 w-full rounded-[32px] border border-slate-100 bg-white py-4 shadow-[0_20px_50px_rgba(0,0,0,0.15)] animate-in slide-in-from-top-2 duration-300">
                                {searchResults.length > 0 ? (
                                    searchResults.map((res, i) => (
                                        <button
                                            key={i}
                                            onClick={() => { navigate(res.path); setSearchQuery(''); }}
                                            className="group flex w-full items-center gap-4 px-6 py-4 text-slate-600 transition-all hover:bg-slate-50"
                                        >
                                            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-50 shadow-inner transition-all group-hover:bg-white">
                                                <span className="material-symbols-outlined text-[18px] transition-colors group-hover:text-teal-500">{res.icon}</span>
                                            </div>
                                            <div className="text-left">
                                                <p className="mb-1 text-[11px] font-black uppercase tracking-widest leading-none">Open {res.label}</p>
                                                <p className="text-[9px] font-bold uppercase tracking-tighter text-slate-400 opacity-70">Admin page</p>
                                            </div>
                                        </button>
                                    ))
                                ) : (
                                    <div className="px-8 py-6 text-center opacity-40">
                                        <span className="material-symbols-outlined mb-2 text-[32px]">find_in_page</span>
                                        <p className="text-[10px] font-black uppercase tracking-[0.3em]">No results</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                <div className="flex items-center gap-6">
                    <div className="hidden xl:flex items-center gap-3 rounded-[24px] border border-white/70 bg-white/70 px-5 py-3 shadow-[0_12px_24px_rgba(15,23,42,0.05)]">
                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-50 text-teal-600 shadow-inner">
                            <span className="material-symbols-outlined text-[20px]">shield_person</span>
                        </div>
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-[0.25em] text-slate-400">Status</p>
                            <p className="mt-1 text-xs font-black uppercase tracking-[0.14em] text-slate-900">Admin Online</p>
                        </div>
                    </div>

                    <div className="relative">
                        <div
                            className="group flex cursor-pointer items-center gap-4 rounded-[26px] border border-white/70 bg-white/75 px-5 py-3 shadow-[0_12px_24px_rgba(15,23,42,0.05)] transition-all hover:-translate-y-0.5 hover:shadow-[0_18px_32px_rgba(15,23,42,0.08)]"
                            onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                        >
                            <div className="text-right">
                                <p className="text-xs font-black uppercase tracking-tight text-slate-900 transition-all group-hover:text-teal-600">{adminName}</p>
                                <p className="mt-1.5 text-[9px] font-black uppercase tracking-widest text-slate-400 opacity-70">{adminRole}</p>
                            </div>
                            <div className="w-12 rounded-[18px] border-2 border-slate-100 p-0.5 shadow-sm transition-all group-hover:border-teal-500 h-12">
                                <img src={adminAvatar} alt="Admin" className="h-full w-full rounded-[14px] object-cover" />
                            </div>
                        </div>

                        {isProfileDropdownOpen && (
                            <div className="absolute right-0 z-[60] mt-6 w-64 rounded-[32px] border border-slate-100 bg-white py-4 shadow-[0_20px_50px_rgba(0,0,0,0.1)] animate-in slide-in-from-top-4 duration-300">
                                <Link to="/admin/settings" className="group/item flex items-center gap-4 px-6 py-4 text-slate-600 transition-all hover:bg-slate-50">
                                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-50 shadow-inner transition-all group-hover/item:bg-white">
                                        <span className="material-symbols-outlined text-[18px]">person</span>
                                    </div>
                                    <span className="text-[10px] font-black uppercase tracking-widest">Profile</span>
                                </Link>
                                <div className="mx-6 my-3 h-px bg-slate-50" />
                                <button
                                    onClick={() => { setShowLogoutModal(true); setIsProfileDropdownOpen(false); }}
                                    className="group/item flex w-full items-center gap-4 px-6 py-4 text-left text-red-500 transition-all hover:bg-red-50"
                                >
                                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-red-50/50 shadow-inner transition-all group-hover/item:bg-white">
                                        <span className="material-symbols-outlined text-[18px]">logout</span>
                                    </div>
                                    <span className="text-[10px] font-black uppercase tracking-widest">Log Out</span>
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </header>

            <main className="relative ml-72 min-h-screen w-[calc(100%-18rem)] px-8 pb-16 pt-36 xl:px-10">
                <div className="mx-auto w-full max-w-[1580px]">
                    {children}
                </div>
            </main>
        </div>
    );
};

export default AdminLayout;
