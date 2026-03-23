import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDashboardData } from '../hooks/useDashboardData';
import { notifyInfo, notifySuccess } from '../utils/toast';

const Settings = () => {
    const { profile, actions } = useDashboardData();
    const [activeTab, setActiveTab] = useState('profile');
    const [editMode, setEditMode] = useState(false);
    const [formData, setFormData] = useState(profile);

    const tabs = [
        { id: 'profile', icon: 'person', label: 'Account Settings', color: 'teal' },
        { id: 'security', icon: 'security', label: 'Security & Privacy', color: 'rose' },
        { id: 'notifications', icon: 'notifications', label: 'Notifications', color: 'indigo' },
        { id: 'platform', icon: 'settings_suggest', label: 'Platform Configuration', color: 'amber' },
        { id: 'roles', icon: 'admin_panel_settings', label: 'User Roles & Permission', color: 'slate' },
        { id: 'appearance', icon: 'palette', label: 'Appearance Settings', color: 'teal' },
        { id: 'preferences', icon: 'schedule', label: 'System Preferences', color: 'indigo' },
        { id: 'data', icon: 'analytics', label: 'Data & Reports', color: 'amber' },
    ];

    const handleSave = () => {
        actions.updateProfile(formData);
        setEditMode(false);
        notifySuccess('Admin settings were saved successfully.', 'Settings saved');
    };

    // Helper toggle component
    const SettingToggle = ({ label, description, checked, onChange }) => (
        <div className="flex items-center justify-between p-4 bg-slate-50/50 rounded-2xl border border-slate-100 hover:bg-white hover:shadow-sm transition-all group">
            <div className="flex flex-col gap-0.5">
                <span className="text-[11px] font-black text-slate-800 uppercase tracking-tight">{label}</span>
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-none">{description}</span>
            </div>
            <button
                onClick={onChange}
                className={`w-10 h-5 rounded-full relative transition-all ${checked ? 'bg-teal-500' : 'bg-slate-200'}`}
            >
                <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${checked ? 'left-6' : 'left-1'}`} />
            </button>
        </div>
    );

    return (
        <div className="w-full animate-in fade-in duration-700 min-h-[calc(100vh-120px)] flex flex-col">
            {/* Page Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4 px-2">
                <div>
                    <h1 className="text-2xl font-black text-slate-900 leading-none mb-1.5 uppercase tracking-tighter">Command Center</h1>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Advanced system architecture and administrative synchronization</p>
                </div>
                <div className="flex items-center gap-2">
                    <button className="p-2.5 bg-white border border-slate-100 text-slate-400 rounded-xl hover:bg-slate-50 transition-all shadow-sm">
                        <span className="material-symbols-outlined text-[20px]">sync</span>
                    </button>
                    <button
<<<<<<< Updated upstream
                        onClick={() => setEditMode(!editMode)}
                        className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${editMode ? 'bg-teal-600 text-white shadow-lg shadow-teal-100' : 'bg-slate-900 text-white shadow-lg shadow-slate-200'
=======
                        onClick={() => {
                            if (editMode) {
                                handleSave();
                                return;
                            }

                            setEditMode(true);
                            notifyInfo('Edit mode enabled for admin settings.', 'Settings editing');
                        }}
                        className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${editMode ? 'bg-[#14B8A6] text-white shadow-lg shadow-teal-100' : 'bg-slate-900 text-white shadow-lg shadow-slate-200'
>>>>>>> Stashed changes
                            }`}
                    >
                        {editMode ? 'Deploy Sync' : 'Configure Mode'}
                    </button>
                </div>
            </div>

            <div className="flex flex-col lg:flex-row gap-8 flex-1">
                {/* Left Side: Category Cards */}
                <div className="w-full lg:w-80 space-y-3">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`w-full group relative flex flex-col p-5 rounded-[28px] transition-all overflow-hidden border ${activeTab === tab.id
                                ? 'bg-white border-slate-900 shadow-2xl shadow-slate-100 translate-x-2'
                                : 'bg-white/50 border-slate-100 hover:border-slate-300 hover:bg-white'
                                }`}
                        >
                            <div className="flex items-center justify-between mb-3">
                                <div className={`p-2.5 rounded-2xl ${activeTab === tab.id ? 'bg-slate-900 text-white' : 'bg-slate-50 text-slate-400 group-hover:bg-slate-100'}`}>
                                    <span className={`material-symbols-outlined text-[20px] ${activeTab === tab.id ? 'filled-icon' : ''}`}>{tab.icon}</span>
                                </div>
                                <span className={`material-symbols-outlined text-[18px] transition-all ${activeTab === tab.id ? 'text-slate-900 opacity-100' : 'text-slate-200 opacity-0 group-hover:opacity-100'}`}>arrow_forward</span>
                            </div>
                            <span className={`text-[12px] font-black uppercase tracking-tight mb-1 text-left ${activeTab === tab.id ? 'text-slate-900' : 'text-slate-500'}`}>{tab.label}</span>
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest text-left leading-none">System Module Access</span>

                            {activeTab === tab.id && (
                                <motion.div
                                    layoutId="activeGlow"
                                    className="absolute -right-4 -bottom-4 w-12 h-12 bg-teal-500/10 blur-2xl rounded-full"
                                />
                            )}
                        </button>
                    ))}
                </div>

                {/* Right Side: Detail Panel */}
                <div className="flex-1 bg-white rounded-[40px] border border-slate-100 shadow-xl shadow-slate-200/20 overflow-hidden flex flex-col">
                    <div className="flex-1 overflow-y-auto p-10 custom-scrollbar">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={activeTab}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="space-y-10"
                            >
                                {/* HEADER OF PANEL */}
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center">
                                        <span className="material-symbols-outlined text-[24px] filled-icon">
                                            {tabs.find(t => t.id === activeTab)?.icon}
                                        </span>
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter leading-none mb-1">
                                            {tabs.find(t => t.id === activeTab)?.label}
                                        </h3>
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Configure workspace parameters and authority</p>
                                    </div>
                                </div>

                                {/* CONTENT BLOCKS */}
                                {activeTab === 'profile' && (
                                    <div className="space-y-8">
                                        <div className="flex flex-col items-center lg:items-start lg:flex-row gap-10">
                                            <div className="relative group">
                                                <div className="w-32 h-32 rounded-[32px] ring-[12px] ring-slate-50 overflow-hidden shadow-inner relative bg-slate-100">
                                                    <img src="https://ui-avatars.com/api/?name=Alex+Supervisor&background=0F172A&color=2DD4BF&bold=true&size=200" alt="Admin" className="w-full h-full object-cover group-hover:scale-110 transition-all duration-700" />
                                                    <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center cursor-pointer">
                                                        <span className="material-symbols-outlined text-white text-xl">camera_enhance</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-5 w-full">
                                                {[
                                                    { label: 'Full Display Name', value: 'Alex Supervisor' },
                                                    { label: 'Professional Handle', value: 'alex.sup@skillnest.com' },
                                                    { label: 'Secure Line', value: '+1 (555) 000-0000' },
                                                    { label: 'System Job Role', value: 'Project Manager' }
                                                ].map((field, i) => (
                                                    <div key={i} className="space-y-1.5">
                                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">{field.label}</label>
                                                        <input
                                                            type="text"
                                                            defaultValue={field.value}
                                                            className="w-full bg-slate-50 border-none rounded-2xl py-4 px-5 text-xs font-bold text-slate-700 shadow-inner focus:ring-2 focus:ring-teal-500/20 transition-all"
                                                        />
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'security' && (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <SettingToggle label="Two-Factor Authentication" description="Enable secure biometric/app login" checked={true} />
                                        <SettingToggle label="Login Activity history" description="Track unauthorized access attempts" checked={false} />
                                        <SettingToggle label="Device Encryption" description="Secure data at rest for sessions" checked={true} />
                                        <SettingToggle label="Account recovery" description="Automated emergency reset protocol" checked={false} />
                                        <div className="col-span-2 p-6 bg-slate-900 rounded-[32px] text-white flex items-center justify-between shadow-xl shadow-slate-200">
                                            <div>
                                                <h4 className="text-[14px] font-black uppercase tracking-tight mb-1">Rotational Passkey Requirement</h4>
                                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Next mandatory cycle: 14 days</p>
                                            </div>
                                            <button className="px-6 py-3 bg-white/10 text-white rounded-2xl text-[9px] font-black uppercase tracking-widest hover:bg-white/20 transition-all">Update Now</button>
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'notifications' && (
                                    <div className="space-y-4">
                                        <SettingToggle label="Email Transmission" description="Primary node for system alerts" checked={true} />
                                        <SettingToggle label="Real-time Push Alerts" description="Edge notifications via dashboard" checked={true} />
                                        <SettingToggle label="Complaint Escalations" description="Instant alert for high priority tickets" checked={true} />
                                        <SettingToggle label="Weekly Performance Summary" description="Automated workspace analytics batch" checked={false} />
                                    </div>
                                )}

                                {activeTab === 'platform' && (
                                    <div className="grid grid-cols-2 gap-4">
                                        {['Manage Categories', 'Company Nodes', 'Approval Logic', 'Deadline Registry', 'Feedback Moderation', 'Workflow Engine'].map((m) => (
                                            <button key={m} className="p-8 bg-slate-50 rounded-[32px] border border-slate-100 flex flex-col gap-4 hover:bg-white hover:shadow-xl hover:-translate-y-1 transition-all group">
                                                <div className="w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center group-hover:bg-slate-900 group-hover:text-white transition-all">
                                                    <span className="material-symbols-outlined text-[20px]">settings</span>
                                                </div>
                                                <div className="text-left">
                                                    <span className="text-[12px] font-black text-slate-800 uppercase tracking-tight block leading-none mb-1">{m}</span>
                                                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block leading-none">Configure system core module</span>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                )}

                                {activeTab === 'roles' && (
                                    <div className="space-y-6">
                                        <div className="p-6 bg-slate-50 border border-slate-100 rounded-[32px] flex items-center justify-between">
                                            <div className="flex items-center gap-4">
                                                <div className="w-12 h-12 bg-white rounded-2xl shadow-sm flex items-center justify-center">
                                                    <span className="material-symbols-outlined text-slate-900">group_add</span>
                                                </div>
                                                <div>
                                                    <span className="text-[12px] font-black text-slate-800 uppercase tracking-tight block leading-none mb-1">Super Admin Role</span>
                                                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block leading-none">Complete system orchestration authority</span>
                                                </div>
                                            </div>
                                            <div className="flex -space-x-3">
                                                {[1, 2, 3].map(i => (
                                                    <img key={i} src={`https://i.pravatar.cc/100?img=${i + 10}`} className="w-8 h-8 rounded-full border-2 border-white shadow-sm" alt="Admin" />
                                                ))}
                                                <div className="w-8 h-8 rounded-full bg-slate-900 border-2 border-white flex items-center justify-center text-[10px] text-white font-black">+4</div>
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <SettingToggle label="Moderate All Complaints" description="Full control over ticket resolution" checked={true} />
                                            <SettingToggle label="System Configuration" description="Modify core architecture parameters" checked={false} />
                                            <SettingToggle label="Financial Registry Access" description="View and export payment logs" checked={true} />
                                            <SettingToggle label="User Authority override" description="Modify permissions of subordinate admins" checked={false} />
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'preferences' && (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        {[
                                            { label: 'System Language', value: 'English (US) - UTF-8' },
                                            { label: 'Timezone Offset', value: 'UTC +05:30 (Colombo)' },
                                            { label: 'Auto Logout Timer', value: '60 Minutes (High Security)' },
                                            { label: 'Default Home node', value: 'Global Dashboard Performance' }
                                        ].map((p, i) => (
                                            <div key={i} className="p-6 bg-slate-50 border border-slate-100 rounded-[32px] relative group overflow-hidden">
                                                <div className="relative z-10">
                                                    <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">{p.label}</span>
                                                    <span className="text-[12px] font-black text-slate-800 uppercase tracking-tight block">{p.value}</span>
                                                </div>
                                                <div className="absolute right-6 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-all">
                                                    <span className="material-symbols-outlined text-slate-900">edit_square</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {activeTab === 'data' && (
                                    <div className="space-y-4">
                                        <div className="p-8 bg-gradient-to-br from-slate-900 to-slate-800 rounded-[40px] text-white relative overflow-hidden">
                                            <div className="relative z-10">
                                                <h4 className="text-lg font-black uppercase tracking-tighter mb-2">Automated Data Archiver</h4>
                                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-6 max-w-xs">Last snapshot synchronized on 21 March, 2026 at 04:12 PM</p>
                                                <div className="flex gap-3">
                                                    <button className="px-6 py-3 bg-teal-500 text-white rounded-2xl text-[9px] font-black uppercase tracking-widest shadow-lg shadow-teal-500/20">Init Sync</button>
                                                    <button className="px-6 py-3 bg-white/10 text-white rounded-2xl text-[9px] font-black uppercase tracking-widest hover:bg-white/20 transition-all">Download Log</button>
                                                </div>
                                            </div>
                                            <div className="absolute -right-10 -bottom-10 opacity-10 scale-150">
                                                <span className="material-symbols-outlined text-[120px]">cloud_sync</span>
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-3 gap-4 text-center">
                                            {['Active Records', 'Stored Assets', 'Database Load'].map((stat, i) => (
                                                <div key={i} className="p-6 bg-slate-50 border border-slate-100 rounded-[32px]">
                                                    <span className="text-[20px] font-black text-slate-900 block leading-none mb-1">{i === 2 ? '14%' : '12,' + (i * 400 + 422)}</span>
                                                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block">{stat}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </motion.div>
                        </AnimatePresence>
                    </div>

                    <div className="p-8 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse" />
                            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">All modules synchronized</span>
                        </div>
                        <div className="flex gap-3">
<<<<<<< Updated upstream
                            <button className="px-6 py-2.5 bg-white text-slate-400 text-[9px] font-black uppercase tracking-widest rounded-xl hover:bg-slate-100 transition-all border border-slate-200">Reset Workspace</button>
                            <button className="px-8 py-2.5 bg-slate-900 text-white text-[9px] font-black uppercase tracking-widest rounded-xl hover:bg-black transition-all shadow-lg shadow-slate-200">Execute Sync</button>
=======
                            <button className="px-6 py-2.5 bg-white text-slate-400 text-[0.8125rem] font-black uppercase tracking-widest rounded-xl hover:bg-slate-100 transition-all border border-slate-200">Reset Workspace</button>
                            <button
                                onClick={handleSave}
                                className="px-8 py-2.5 bg-slate-900 text-white text-[0.8125rem] font-black uppercase tracking-widest rounded-xl hover:bg-black transition-all shadow-lg shadow-slate-200"
                            >
                                Execute Sync
                            </button>
>>>>>>> Stashed changes
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Settings;
