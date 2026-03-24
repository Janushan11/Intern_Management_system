import React, { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import LogoutModal from '../modals/LogoutModal';

const RoleDashboardLayout = ({ title, badge, navItems, quickActions = [], children }) => {
    const location = useLocation();
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const [showLogoutModal, setShowLogoutModal] = useState(false);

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
        navigate('/', { replace: true });
    };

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
                        <div className="rounded-2xl border border-slate-200 bg-white px-5 py-3 text-right shadow-sm">
                            <p className="text-xs font-black uppercase tracking-tight text-slate-900">{user?.name}</p>
                            <p className="mt-1 text-[10px] font-black uppercase tracking-[0.22em] text-slate-400">{user?.role}</p>
                        </div>
                    </div>
                </header>

                <main className="flex-1 px-10 py-10">{children}</main>
            </div>
        </div>
    );
};

export default RoleDashboardLayout;
