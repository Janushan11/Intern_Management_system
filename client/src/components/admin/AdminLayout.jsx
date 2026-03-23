import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDashboardData } from '../../hooks/useDashboardData';
import LogoutModal from '../modals/LogoutModal';
import { useAuth } from '../../context/AuthContext';

const AdminLayout = ({ children }) => {
    const location = useLocation();
    const navigate = useNavigate();
    const { notifications, profile, actions } = useDashboardData();
    const { logout } = useAuth();
    const [showLogoutModal, setShowLogoutModal] = useState(false);
    const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);

    const unreadNotifications = notifications.filter(n => n.unread).length;
    const [searchQuery, setSearchQuery] = useState('');
    const [isSearchFocused, setIsSearchFocused] = useState(false);

    const searchResults = searchQuery.length > 2 ? [
        { label: 'Users Registry', path: '/admin/users', icon: 'group' },
        { label: 'Internship Hub', path: '/admin/internships', icon: 'business_center' },
        { label: 'Applications', path: '/admin/applications', icon: 'description' },
        { label: 'Audit Reports', path: '/admin/reports', icon: 'analytics' },
    ].filter(item => item.label.toLowerCase().includes(searchQuery.toLowerCase())) : [];

    const handleLogout = () => {
        logout();
        setShowLogoutModal(false);
        navigate('/', { replace: true });
    };

    const getNavLinkClass = (path) => {
        const isActive = location.pathname === path;
        return `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group relative ${isActive
            ? 'bg-white/10 text-white shadow-sm border border-white/10'
            : 'text-slate-400 hover:text-white hover:bg-white/5'
            }`;
    };

    const getNavIconClass = (path) => {
        const isActive = location.pathname === path;
        return `material-symbols-outlined transition-colors ${isActive ? 'text-[#2DD4BF] filled-icon' : 'text-slate-500 group-hover:text-white'
            }`;
    };

    return (
        <div className="flex min-h-screen bg-[#F8FAFC] overflow-x-hidden font-manrope selection:bg-teal-100 selection:text-teal-900">
            {/* Sidebar */}
            <aside className="fixed left-0 top-0 w-72 h-full bg-[#0F172A] text-slate-400 z-50 flex flex-col border-r border-white/5 shadow-[20px_0_60px_-15px_rgba(0,0,0,0.3)]">
                <div className="p-10 pb-12">
                    <h1 className="text-3xl font-black tracking-tighter text-white flex flex-col gap-0 leading-[0.8]">
                        Skill Nest
                        <span className="text-[10px] text-teal-400 font-black uppercase tracking-[0.3em] mt-3 opacity-80">Admin Console</span>
                    </h1>
                </div>

                <nav className="flex-1 px-6 flex flex-col gap-2 overflow-y-auto custom-scrollbar">
                    <Link className={getNavLinkClass('/admin')} to="/admin">
                        <span className={getNavIconClass('/admin')}>dashboard</span>
                        <span className="text-[11px] font-black uppercase tracking-widest">Dashboard</span>
                    </Link>
                    <Link className={getNavLinkClass('/admin/users')} to="/admin/users">
                        <span className={getNavIconClass('/admin/users')}>group</span>
                        <span className="text-[11px] font-black uppercase tracking-widest">Users Registry</span>
                    </Link>
                    <Link className={getNavLinkClass('/admin/internships')} to="/admin/internships">
                        <span className={getNavIconClass('/admin/internships')}>business_center</span>
                        <span className="text-[11px] font-black uppercase tracking-widest">Internship Hub</span>
                    </Link>
                    <Link className={getNavLinkClass('/admin/applications')} to="/admin/applications">
                        <span className={getNavIconClass('/admin/applications')}>description</span>
                        <span className="text-[11px] font-black uppercase tracking-widest">Applications</span>
                    </Link>
                    <Link className={getNavLinkClass('/admin/reports')} to="/admin/reports">
                        <span className={getNavIconClass('/admin/reports')}>analytics</span>
                        <span className="text-[11px] font-black uppercase tracking-widest">Audit Reports</span>
                    </Link>
                    <Link className={getNavLinkClass('/admin/blogs')} to="/admin/blogs">
                        <span className={getNavIconClass('/admin/blogs')}>feedback</span>
                        <span className="text-[11px] font-black uppercase tracking-widest">Moderation</span>
                    </Link>
                    <Link className={getNavLinkClass('/admin/complaints')} to="/admin/complaints">
                        <span className={getNavIconClass('/admin/complaints')}>confirmation_number</span>
                        <span className="text-[11px] font-black uppercase tracking-widest">Support Desk</span>
                    </Link>

                    <div className="mt-auto mb-6 pt-10 px-0 space-y-2">
                        <Link className={getNavLinkClass('/admin/notifications')} to="/admin/notifications">
                            <span className={getNavIconClass('/admin/notifications')}>notifications</span>
                            <span className="text-[11px] font-black uppercase tracking-widest">Alerts</span>
                            {unreadNotifications > 0 && (
                                <span className="absolute right-5 top-1/2 -translate-y-1/2 w-5 h-5 bg-teal-500 text-white text-[9px] font-black rounded-full flex items-center justify-center border-2 border-[#0F172A] shadow-lg animate-pulse">
                                    {unreadNotifications}
                                </span>
                            )}
                        </Link>
                        <Link className={getNavLinkClass('/admin/settings')} to="/admin/settings">
                            <span className={getNavIconClass('/admin/settings')}>settings</span>
                            <span className="text-[11px] font-black uppercase tracking-widest">Settings</span>
                        </Link>
                        <button onClick={() => setShowLogoutModal(true)} className="flex items-center gap-4 px-5 py-4 rounded-2xl text-[#F87171] hover:bg-red-500/10 transition-all group w-full text-left">
                            <span className="material-symbols-outlined text-[20px] text-inherit group-hover:filled-icon">logout</span>
                            <span className="text-[11px] font-black uppercase tracking-widest">Sign out</span>
                        </button>
                    </div>
                </nav>
            </aside>

            {/* Logout Modal */}
            <LogoutModal
                isOpen={showLogoutModal}
                onClose={() => setShowLogoutModal(false)}
                onConfirm={handleLogout}
            />

            <header className="fixed top-0 right-0 w-[calc(100%-18rem)] h-24 z-40 bg-white/80 backdrop-blur-xl border-b border-slate-100 flex justify-between items-center px-12 font-manrope">
                <div className="relative w-[420px] flex items-center group">
                    <span className="material-symbols-outlined absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 text-[20px] group-focus-within:text-teal-500 transition-colors">search</span>
                    <input
                        className="w-full bg-slate-50 border-none rounded-[20px] py-3.5 pl-14 pr-6 text-xs font-bold text-slate-700 placeholder:text-slate-400 focus:ring-2 focus:ring-teal-500/10 transition-all"
                        placeholder="Search system nodes, users, and logs..."
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onFocus={() => setIsSearchFocused(true)}
                        onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
                    />

                    {/* Quick Search Overlay */}
                    {isSearchFocused && searchQuery.length > 0 && (
                        <div className="absolute top-full left-0 w-full mt-4 bg-white rounded-[32px] shadow-[0_20px_50px_rgba(0,0,0,0.15)] border border-slate-100 py-4 z-50 animate-in slide-in-from-top-2 duration-300">
                            {searchResults.length > 0 ? (
                                searchResults.map((res, i) => (
                                    <button
                                        key={i}
                                        onClick={() => { navigate(res.path); setSearchQuery(''); }}
                                        className="w-full flex items-center gap-4 px-6 py-4 hover:bg-slate-50 text-slate-600 transition-all group"
                                    >
                                        <div className="w-10 h-10 rounded-2xl bg-slate-50 flex items-center justify-center group-hover:bg-white shadow-inner">
                                            <span className="material-symbols-outlined text-[18px] group-hover:text-teal-500 transition-colors">{res.icon}</span>
                                        </div>
                                        <div className="text-left">
                                            <p className="text-[11px] font-black uppercase tracking-widest leading-none mb-1">Go to {res.label}</p>
                                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter opacity-70">Core administrative node</p>
                                        </div>
                                    </button>
                                ))
                            ) : (
                                <div className="px-8 py-6 text-center opacity-40">
                                    <span className="material-symbols-outlined text-[32px] mb-2">find_in_page</span>
                                    <p className="text-[10px] font-black uppercase tracking-[0.3em]">No matching nodes</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                <div className="flex items-center gap-8">
                    <button className="flex items-center gap-3 bg-[#0F172A] hover:bg-black text-white px-7 py-3.5 rounded-[20px] text-[10px] font-black uppercase tracking-[0.15em] transition-all shadow-xl shadow-slate-200 hover:scale-[1.02] active:scale-95 leading-none">
                        <span className="material-symbols-outlined text-[18px]">add</span>
                        Create Entry
                    </button>

                    <div className="relative">
                        <div
                            className="flex items-center gap-4 pl-8 border-l border-slate-100 cursor-pointer group"
                            onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                        >
                            <div className="text-right">
                                <p className="text-xs font-black text-slate-900 leading-none group-hover:text-teal-600 transition-all uppercase tracking-tight">{profile.name}</p>
                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-1.5 opacity-70">{profile.designation}</p>
                            </div>
                            <div className="w-12 h-12 rounded-[18px] border-2 border-slate-100 p-0.5 group-hover:border-teal-500 transition-all shadow-sm">
                                <img src="https://ui-avatars.com/api/?name=Admin+User&background=0F172A&color=fff&bold=true" alt="Admin" className="w-full h-full rounded-[14px] object-cover" />
                            </div>
                        </div>

                        {/* Profile Dropdown */}
                        {isProfileDropdownOpen && (
                            <div className="absolute right-0 mt-6 w-64 bg-white rounded-[32px] shadow-[0_20px_50px_rgba(0,0,0,0.1)] border border-slate-100 py-4 z-[60] animate-in slide-in-from-top-4 duration-300">
                                <Link to="/admin/settings" className="flex items-center gap-4 px-6 py-4 hover:bg-slate-50 text-slate-600 transition-all group/item">
                                    <div className="w-8 h-8 rounded-xl bg-slate-50 flex items-center justify-center group-hover/item:bg-white shadow-inner">
                                        <span className="material-symbols-outlined text-[18px]">settings</span>
                                    </div>
                                    <span className="text-[10px] font-black uppercase tracking-widest">Workspace</span>
                                </Link>
                                <a href="#" className="flex items-center gap-4 px-6 py-4 hover:bg-slate-50 text-slate-600 transition-all group/item">
                                    <div className="w-8 h-8 rounded-xl bg-slate-50 flex items-center justify-center group-hover/item:bg-white shadow-inner">
                                        <span className="material-symbols-outlined text-[18px]">person</span>
                                    </div>
                                    <span className="text-[10px] font-black uppercase tracking-widest">Profile Root</span>
                                </a>
                                <div className="h-px bg-slate-50 my-3 mx-6" />
                                <button
                                    onClick={() => { setShowLogoutModal(true); setIsProfileDropdownOpen(false); }}
                                    className="flex items-center gap-4 px-6 py-4 hover:bg-red-50 text-red-500 transition-all w-full text-left group/item"
                                >
                                    <div className="w-8 h-8 rounded-xl bg-red-50/50 flex items-center justify-center group-hover/item:bg-white shadow-inner">
                                        <span className="material-symbols-outlined text-[18px]">logout</span>
                                    </div>
                                    <span className="text-[10px] font-black uppercase tracking-widest">Terminate</span>
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </header>

            <main className="ml-72 pt-36 pb-16 px-12 w-[calc(100%-18rem)] min-h-screen">
                {children}
            </main>
        </div>
    );
};

export default AdminLayout;
