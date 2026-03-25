import React, { useState } from 'react';
import { useDashboardData } from '../hooks/useDashboardData';
import { generateUserReportPDF } from '../utils/pdfGenerator';
import { useEngagement } from '../components/common/GlobalEngagement';
import { motion, AnimatePresence } from 'framer-motion';

const UserManagement = () => {
    const { users, actions } = useDashboardData();
    const { showToast } = useEngagement();
    const [activeTab, setActiveTab] = useState('All Users');
    const [searchQuery, setSearchQuery] = useState('');
    const [roleFilter, setRoleFilter] = useState('All Roles');
    const [statusFilter, setStatusFilter] = useState('Status');

    // Form State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState(null);
    const [formErrors, setFormErrors] = useState({});
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        role: 'Intern',
        org: '',
        status: 'Active'
    });

    const tabs = ['All Users', 'Interns', 'Companies', 'Supervisors', 'Admins'];

    const isCompanyUser = (user) => ['Company', 'HR'].includes(user.role);
    const matchesUserTab = (user, tab) => {
        if (tab === 'All Users') return true;
        if (tab === 'Interns') return user.role === 'Intern';
        if (tab === 'Companies') return isCompanyUser(user);
        if (tab === 'Supervisors') return user.role === 'Supervisor';
        if (tab === 'Admins') return user.role === 'Admin';
        return false;
    };

    const matchesRoleSelection = (user, role) => {
        if (role === 'All Roles') return true;
        if (role === 'Interns') return user.role === 'Intern';
        if (role === 'Companies' || role === 'Company') return isCompanyUser(user);
        return user.role === role;
    };

    // Validation Logic
    const validateForm = () => {
        const errors = {};
        if (!formData.name.trim()) errors.name = 'Full Name is required';
        if (!formData.email.trim()) {
            errors.email = 'Email address is required';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            errors.email = 'Invalid email format';
        }
        if (!formData.org.trim()) errors.org = 'Organization/Hub is required';

        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSaveUser = async (e) => {
        e.preventDefault();
        if (!validateForm()) {
            showToast('Please fix the errors in the form', 'error');
            return;
        }

        const roleMap = {
            'Intern': 'intern',
            'Company': 'hr',
            'Supervisor': 'supervisor',
            'Admin': 'admin'
        };

        const submissionData = {
            ...formData,
            role: roleMap[formData.role] || formData.role.toLowerCase()
        };

        try {
            if (editingUser) {
                await actions.updateUser(editingUser.id, submissionData);
                showToast(`User ${formData.name} updated successfully`, 'success');
            } else {
                if (!submissionData.password) submissionData.password = 'SkillNest123!';
                await actions.createUser(submissionData);
                showToast(`New user ${formData.name} provisioned successfully`, 'success');
            }

            setIsModalOpen(false);
            setEditingUser(null);
            setFormData({ name: '', email: '', role: 'Intern', org: '', status: 'Active' });
            setFormErrors({});
        } catch (error) {
            showToast(error.response?.data?.message || 'Failed to save user', 'error');
        }
    };

    const openCreateModal = () => {
        setEditingUser(null);
        setFormData({ name: '', email: '', role: 'Intern', org: '', status: 'Active' });
        setFormErrors({});
        setIsModalOpen(true);
    };

    const openEditModal = (user) => {
        setEditingUser(user);
        setFormData({
            name: user.name,
            email: user.email,
            role: user.role,
            org: user.org,
            status: user.status
        });
        setFormErrors({});
        setIsModalOpen(true);
    };

    const handleDeleteUser = async (user) => {
        try {
            await actions.deleteUser(user.id);
            showToast(`Node ${user.name} decommissioned from registry`, 'warning', 'User removed');
        } catch (error) {
            showToast(error?.response?.data?.message || 'Unable to remove this user from the registry.', 'error', 'Delete failed');
        }
    };

    // Filter Logic
    const filteredUsers = users.filter(user => {
        const matchesSearch = user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            user.email.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesTab = matchesUserTab(user, activeTab);
        const matchesRole = matchesRoleSelection(user, roleFilter);
        const matchesStatus = statusFilter === 'Status' || user.status === statusFilter;

        return matchesSearch && matchesTab && matchesRole && matchesStatus;
    });

    const metrics = [
        { label: 'TOTAL USERS', value: users.length, trend: '+12% this month', icon: 'group', color: 'text-teal-500', bg: 'bg-teal-50' },
        { label: 'ACTIVE INTERNS', value: users.filter(u => u.role === 'Intern').length, trend: '65% capacity', icon: 'school', color: 'text-emerald-500', bg: 'bg-emerald-50' },
        { label: 'COMPANIES', value: users.filter(isCompanyUser).length, trend: '14 new this week', icon: 'domain', color: 'text-blue-500', bg: 'bg-blue-50' },
        { label: 'SUPERVISORS', value: users.filter(u => u.role === 'Supervisor').length, trend: '92% Verified', icon: 'badge', color: 'text-orange-500', bg: 'bg-orange-50' },
    ];

    return (
        <div className="w-full animate-in fade-in duration-700">
            {/* LARGE COMMAND HEADER */}
            <div className="mb-10">
                <h1 className="text-6xl font-black text-slate-900 tracking-tighter mb-2 uppercase leading-[0.8] animate-in slide-in-from-left duration-700">USERS</h1>
                <p className="text-slate-400 font-black text-[10px] uppercase tracking-[0.3em] ml-1">Manage users and access</p>
            </div>

            {/* Premium Metrics Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
                {metrics.map((m, i) => (
                    <div key={i} className="bg-white p-6 rounded-[32px] border border-slate-100 shadow-sm flex flex-col justify-between group hover:border-[#0D9488]/30 transition-all cursor-default relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-24 h-24 bg-teal-500/5 blur-3xl -mr-12 -mt-12 rounded-full group-hover:bg-teal-500/10 transition-all"></div>
                        <div className="flex justify-between items-start mb-4 relative z-10">
                            <div className={`w-10 h-10 ${m.bg} ${m.color} rounded-[14px] flex items-center justify-center shadow-sm`}>
                                <span className="material-symbols-outlined text-[20px] filled-icon">{m.icon}</span>
                            </div>
                            <span className="text-[9px] font-black px-2 py-0.5 rounded-full bg-teal-50 text-teal-600 border border-teal-100">
                                {m.trend.split(' ')[0]}
                            </span>
                        </div>
                        <div className="relative z-10 transition-transform group-hover:translate-x-1 duration-300">
                            <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] mb-1.5 leading-none">{m.label}</p>
                            <h3 className="text-3xl font-black text-slate-900 leading-none group-hover:text-[#0D9488] transition-colors tracking-tighter">{m.value}</h3>
                        </div>
                    </div>
                ))}
            </div>

            {/* SaaS Filter Bar Section */}
            <div className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden mb-8">
                <div className="p-6 border-b border-slate-50 flex flex-wrap items-center gap-4 bg-white">
                    <div className="relative flex-1 min-w-[320px]">
                        <span className="material-symbols-outlined absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 text-[20px]">search</span>
                        <input
                            className="w-full bg-slate-50 border-none rounded-2xl py-3.5 pl-14 pr-4 text-xs font-bold text-slate-700 placeholder:text-slate-400 focus:ring-2 focus:ring-teal-500/10 transition-all shadow-inner"
                            placeholder="Find identifying nodes, emails, or roles..."
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>

                    <div className="flex items-center gap-3">
                        <select
                            value={roleFilter}
                            onChange={(e) => setRoleFilter(e.target.value)}
                            className="bg-slate-50 border-none rounded-2xl px-5 py-3.5 text-[11px] font-black text-slate-500 uppercase tracking-widest outline-none min-w-[150px] cursor-pointer hover:bg-slate-100 transition-all shadow-sm"
                        >
                            <option>All Roles</option>
                            <option value="Intern">Interns</option>
                            <option value="Company">Companies</option>
                            <option value="Supervisor">Supervisors</option>
                        </select>

                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="bg-slate-50 border-none rounded-2xl px-5 py-3.5 text-[11px] font-black text-slate-500 uppercase tracking-widest outline-none min-w-[150px] cursor-pointer hover:bg-slate-100 transition-all shadow-sm"
                        >
                            <option>Status</option>
                            <option>Active</option>
                            <option>Pending</option>
                            <option>Blocked</option>
                        </select>
                    </div>
                </div>

                <div className="px-6 py-4 bg-slate-50/40 flex justify-between items-center gap-4">
                    <button
                        onClick={() => {
                            generateUserReportPDF(filteredUsers);
                            showToast('User report downloaded successfully', 'success');
                        }}
                        className="flex items-center gap-2 text-slate-400 hover:text-teal-600 font-black text-[10px] uppercase tracking-widest transition-all px-2 group"
                    >
                        <span className="material-symbols-outlined text-[18px] group-hover:scale-110 transition-transform">cloud_download</span>
                        Download User List
                    </button>
                    <button
                        onClick={openCreateModal}
                        className="flex items-center gap-2 bg-[#0D9488] hover:bg-[#0F766E] text-white font-black px-6 py-3 rounded-2xl text-[10px] uppercase tracking-[0.15em] shadow-[0_10px_20px_-5px_rgba(13,148,136,0.3)] transition-all hover:scale-[1.02] active:scale-95 group"
                    >
                        <span className="material-symbols-outlined text-[18px] group-hover:rotate-90 transition-transform">add</span>
                        Add New User
                    </button>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="bg-white rounded-[40px] border border-slate-100 shadow-sm overflow-hidden mb-10 min-h-[400px]">
                <div className="px-8 flex gap-8 border-b border-slate-50 bg-slate-50/30">
                    {tabs.map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`py-5 text-[11px] font-black uppercase tracking-widest transition-all relative ${activeTab === tab
                                ? 'text-[#0D9488]'
                                : 'text-slate-400 hover:text-slate-600'
                                }`}
                        >
                            {tab}
                            {activeTab === tab && (
                                <motion.div layoutId="userTab" className="absolute bottom-0 left-0 w-full h-[3px] bg-[#0D9488] rounded-t-full shadow-[0_-2px_6px_rgba(13,148,136,0.3)]" />
                            )}
                        </button>
                    ))}
                </div>

                <div className="overflow-x-auto overflow-y-hidden">
                    {filteredUsers.length > 0 ? (
                        <table className="w-full text-left">
                            <thead className="bg-[#F8FAFC] text-slate-400 text-[10px] font-black tracking-[0.2em] border-b border-slate-50 uppercase">
                                <tr>
                                    <th className="px-8 py-5">USER DETAILS</th>
                                    <th className="px-8 py-5">ROLE</th>
                                    <th className="px-8 py-5">ORGANIZATION</th>
                                    <th className="px-8 py-5">DATE</th>
                                    <th className="px-8 py-5 text-right">ACTIONS</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {filteredUsers.map((user) => (
                                    <tr key={user.id} className="group border-b border-slate-50/50 transition-all hover:bg-[#F1F7F6]/20">
                                        <td className="px-8 py-6">
                                            <div className="flex items-center gap-4">
                                                <div className="relative flex-shrink-0">
                                                    <img
                                                        src={user.avatar}
                                                        alt={user.name}
                                                        className="w-10 h-10 rounded-xl object-cover shadow-sm ring-1 ring-slate-100 group-hover:ring-teal-200 transition-all"
                                                        onError={(e) => { e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=F1F5F9&color=64748B&bold=true`; }}
                                                    />
                                                    <div className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 border-[3px] border-white rounded-full ${user.status === 'Active' ? 'bg-teal-500' : 'bg-slate-300'}`}></div>
                                                </div>
                                                <div>
                                                    <p className="text-sm font-black text-slate-900 group-hover:text-teal-600 transition-colors leading-tight uppercase tracking-tight">{user.name}</p>
                                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{user.email}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border transition-all ${user.role === 'Intern' ? 'bg-blue-50 text-blue-500 border-blue-100' :
                                                user.role === 'Company' ? 'bg-rose-50 text-rose-500 border-rose-100' :
                                                    'bg-slate-50 text-slate-500 border-slate-100'
                                                }`}>
                                                {user.role}
                                            </span>
                                        </td>
                                        <td className="px-8 py-6">
                                            <p className="text-[11px] font-black text-slate-600 uppercase tracking-tight">{user.org}</p>
                                        </td>
                                        <td className="px-8 py-6">
                                            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-tighter italic">{user.registered}</p>
                                        </td>
                                        <td className="px-8 py-6 text-right">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); openEditModal(user); }}
                                                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-500 shadow-sm transition-all hover:-translate-y-0.5 hover:border-teal-200 hover:bg-teal-50 hover:text-teal-600 hover:shadow-md group/btn"
                                                    title="Edit user"
                                                >
                                                    <span className="material-symbols-outlined text-[20px] group-hover/btn:rotate-12 transition-transform">edit_note</span>
                                                </button>
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleDeleteUser(user);
                                                    }}
                                                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 shadow-sm transition-all hover:-translate-y-0.5 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 hover:shadow-md group/btn"
                                                    title="Delete user"
                                                >
                                                    <span className="material-symbols-outlined text-[18px]">delete_sweep</span>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <div className="h-80 flex flex-col items-center justify-center text-center p-12">
                            <div className="w-20 h-20 bg-slate-50 rounded-[30px] flex items-center justify-center mb-6 shadow-inner ring-1 ring-slate-100 animate-pulse">
                                <span className="material-symbols-outlined text-[40px] text-slate-200">person_search</span>
                            </div>
                            <h4 className="text-sm font-black text-slate-400 uppercase tracking-[0.2em] mb-2">No users found</h4>
                            <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest max-w-[280px]">No users match your current search or filters.</p>
                        </div>
                    )}
                </div>

                <div className="px-8 py-5 border-t border-slate-50 flex justify-between items-center text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-50/20">
                    <p>SYNCHRONIZED WITH <span className="text-slate-900">{filteredUsers.length}</span> ACTIVE NODES</p>
                    <div className="flex gap-3">
                        <button className="px-4 py-2 border border-slate-100 bg-white rounded-xl hover:bg-slate-50 transition-all opacity-50 uppercase shadow-xs group" disabled>
                            <span className="flex items-center gap-2"><span className="material-symbols-outlined text-[14px]">arrow_back_ios</span>PREV</span>
                        </button>
                        <button className="px-4 py-2 border border-slate-100 bg-white rounded-xl hover:bg-slate-50 transition-all uppercase shadow-xs group">
                            <span className="flex items-center gap-2">NEXT <span className="material-symbols-outlined text-[14px]">arrow_forward_ios</span></span>
                        </button>
                    </div>
                </div>
            </div>

            {/* CREATE / EDIT MODAL */}
            <AnimatePresence>
                {isModalOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[200]"
                            onClick={() => setIsModalOpen(false)}
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-[600px] bg-white rounded-[48px] shadow-2xl z-[201] overflow-hidden flex flex-col border border-slate-100"
                        >
                            <div className="p-10 border-b border-slate-50 flex justify-between items-center bg-[#F8FAFC]">
                                <div>
                                    <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tighter leading-none mb-1">
                                        {editingUser ? 'MODIFY NODE' : 'PROVISION NODE'}
                                    </h2>
                                    <p className="text-[10px] font-black text-teal-600 uppercase tracking-[0.3em]">{editingUser ? 'Update Authority Credentials' : 'Register New System Entity'}</p>
                                </div>
                                <button onClick={() => setIsModalOpen(false)} className="w-12 h-12 flex items-center justify-center text-slate-400 hover:text-slate-600 hover:bg-white rounded-2xl transition-all shadow-sm border border-transparent hover:border-slate-100">
                                    <span className="material-symbols-outlined">close</span>
                                </button>
                            </div>

                            <div className="p-10 space-y-8 max-h-[70vh] overflow-y-auto custom-scrollbar">
                                <form onSubmit={handleSaveUser} className="grid grid-cols-2 gap-8">
                                    <div className="col-span-2 space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Full Display Persona</label>
                                        <input
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                            className={`w-full bg-slate-50 border-2 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700 focus:ring-4 focus:ring-teal-500/10 transition-all outline-none ${formErrors.name ? 'border-rose-100 ring-rose-50' : 'border-transparent focus:border-teal-500/20'}`}
                                            placeholder="e.g. Alexander Sterling"
                                        />
                                        {formErrors.name && <p className="text-[9px] font-black text-rose-500 uppercase tracking-widest mt-2 ml-2">{formErrors.name}</p>}
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Email Identity</label>
                                        <input
                                            value={formData.email}
                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                            className={`w-full bg-slate-50 border-2 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700 focus:ring-4 focus:ring-teal-500/10 transition-all outline-none ${formErrors.email ? 'border-rose-100 ring-rose-50' : 'border-transparent focus:border-teal-500/20'}`}
                                            placeholder="sterling@skillnest.v1"
                                        />
                                        {formErrors.email && <p className="text-[9px] font-black text-rose-500 uppercase tracking-widest mt-2 ml-2">{formErrors.email}</p>}
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Registry Role</label>
                                        <select
                                            value={formData.role}
                                            onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                            className="w-full bg-slate-50 border-2 border-transparent rounded-2xl px-5 py-4 text-sm font-bold text-slate-700 focus:border-teal-500/20 focus:ring-4 focus:ring-teal-500/10 transition-all outline-none cursor-pointer"
                                        >
                                            <option value="Intern">Intern Node</option>
                                            <option value="Company">Company Node</option>
                                            <option value="Supervisor">Supervisor Node</option>
                                            <option value="Admin">Core Admin</option>
                                        </select>
                                    </div>

                                    <div className="col-span-2 space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Affiliation (Organization/Hub)</label>
                                        <input
                                            value={formData.org}
                                            onChange={(e) => setFormData({ ...formData, org: e.target.value })}
                                            className={`w-full bg-slate-50 border-2 rounded-2xl px-5 py-4 text-sm font-bold text-slate-700 focus:ring-4 focus:ring-teal-500/10 transition-all outline-none ${formErrors.org ? 'border-rose-100 ring-rose-50' : 'border-transparent focus:border-teal-500/20'}`}
                                            placeholder="e.g. Stanford University · Faculty of Engineering"
                                        />
                                        {formErrors.org && <p className="text-[9px] font-black text-rose-500 uppercase tracking-widest mt-2 ml-2">{formErrors.org}</p>}
                                    </div>
                                </form>
                            </div>

                            <div className="p-10 bg-slate-50 border-t border-slate-100 flex gap-4">
                                <button
                                    onClick={() => setIsModalOpen(false)}
                                    className="flex-1 py-5 bg-white hover:bg-slate-100 text-slate-500 text-xs font-black rounded-3xl border border-slate-100 transition-all uppercase tracking-widest"
                                >
                                    Cancel Provisioning
                                </button>
                                <button
                                    onClick={handleSaveUser}
                                    className="flex-[2] py-5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-black rounded-3xl shadow-xl shadow-slate-200 transition-all active:scale-95 uppercase tracking-widest"
                                >
                                    {editingUser ? 'Synchronize Updates' : 'Execute Provisioning'}
                                </button>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
};

export default UserManagement;
