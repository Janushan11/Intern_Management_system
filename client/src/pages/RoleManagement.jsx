import React, { useEffect, useState } from 'react';
import {
    getAdminRoles,
    getAdminPermissions,
    createAdminRole,
    updateAdminRole,
    deleteAdminRole,
} from '../services/api';
import { notifySuccess, notifyError } from '../utils/toast';
import {
    ShieldCheck,
    Plus,
    Edit2,
    Trash2,
    Check,
    X,
    Lock,
    Info,
    Save,
    Settings2,
    Sparkles,
} from 'lucide-react';

const RoleManagement = () => {
    const [roles, setRoles] = useState([]);
    const [permissions, setPermissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingRole, setEditingRole] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        permissions: [],
    });

    const fetchData = async () => {
        try {
            setLoading(true);
            const [rolesRes, permsRes] = await Promise.all([
                getAdminRoles(),
                getAdminPermissions(),
            ]);
            setRoles(rolesRes.data);
            setPermissions(permsRes.data);
        } catch (error) {
            notifyError('Could not load roles');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleOpenModal = (role = null) => {
        if (role) {
            setEditingRole(role);
            setFormData({
                name: role.name,
                description: role.description,
                permissions: role.permissions || [],
            });
        } else {
            setEditingRole(null);
            setFormData({
                name: '',
                description: '',
                permissions: [],
            });
        }
        setIsModalOpen(true);
    };

    const handlePermissionToggle = (permValue) => {
        setFormData((prev) => {
            const hasPerm = prev.permissions.includes(permValue);
            return {
                ...prev,
                permissions: hasPerm
                    ? prev.permissions.filter((permission) => permission !== permValue)
                    : [...prev.permissions, permValue],
            };
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingRole) {
                await updateAdminRole(editingRole._id, formData);
                notifySuccess('Role updated');
            } else {
                await createAdminRole(formData);
                notifySuccess('Role created');
            }
            setIsModalOpen(false);
            fetchData();
        } catch (error) {
            notifyError(error.response?.data?.message || 'Something went wrong');
        }
    };

    const handleDelete = async (role) => {
        if (role.isSystem) {
            notifyError('System roles cannot be deleted');
            return;
        }

        if (window.confirm(`Are you sure you want to delete the role "${role.name}"?`)) {
            try {
                await deleteAdminRole(role._id);
                notifySuccess('Role deleted');
                fetchData();
            } catch (error) {
                notifyError(error.response?.data?.message || 'Could not delete role');
            }
        }
    };

    return (
        <div className="w-full animate-in fade-in duration-700 font-manrope">
            <div className="mb-10 grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_320px]">
                <div className="rounded-[36px] border border-white/70 bg-white/80 px-8 py-9 shadow-[0_20px_50px_rgba(15,23,42,0.06)] backdrop-blur-sm">
                    <div className="mb-5 h-1.5 w-20 rounded-full bg-gradient-to-r from-teal-500 to-emerald-300" />
                    <div className="flex items-start justify-between gap-6">
                        <div>
                            <p className="mb-3 text-[10px] font-black uppercase tracking-[0.32em] text-teal-600">Roles & Access</p>
                            <h1 className="text-[42px] font-black leading-none tracking-tighter text-slate-950 uppercase">Role Management</h1>
                            <p className="mt-4 max-w-2xl text-sm font-medium leading-7 text-slate-500">
                                Create roles, choose permissions, and manage who can do what.
                            </p>
                        </div>
                        <div className="hidden h-16 w-16 items-center justify-center rounded-[22px] bg-teal-50 text-teal-600 shadow-inner ring-1 ring-teal-100 md:flex">
                            <ShieldCheck className="h-8 w-8" />
                        </div>
                    </div>
                </div>

                <div className="rounded-[36px] border border-slate-200/80 bg-[linear-gradient(135deg,rgba(15,23,42,0.98),rgba(30,41,59,0.96))] px-8 py-8 text-white shadow-[0_24px_60px_rgba(15,23,42,0.22)]">
                    <p className="text-[10px] font-black uppercase tracking-[0.32em] text-teal-300">Permissions</p>
                    <h2 className="mt-4 text-2xl font-black uppercase tracking-tight">Role Access</h2>
                    <p className="mt-4 text-sm font-medium leading-7 text-slate-300">
                        Keep role settings clear and easy to manage.
                    </p>
                    <button
                        onClick={() => handleOpenModal()}
                        className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-teal-500 px-5 py-3 text-[10px] font-black uppercase tracking-[0.18em] text-white shadow-[0_16px_28px_rgba(20,184,166,0.24)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-teal-600 active:translate-y-0"
                    >
                        <Plus className="h-4 w-4" />
                        New Role
                    </button>
                </div>
            </div>

            <div className="mb-8 grid gap-6 md:grid-cols-3">
                <div className="rounded-[28px] border border-slate-200/70 bg-white/90 p-6 shadow-[0_18px_40px_rgba(15,23,42,0.06)]">
                    <p className="text-[10px] font-black uppercase tracking-[0.24em] text-slate-400">Total Roles</p>
                    <p className="mt-3 text-[2rem] font-black leading-none tracking-tighter text-slate-950 uppercase">{roles.length}</p>
                </div>
                <div className="rounded-[28px] border border-slate-200/70 bg-white/90 p-6 shadow-[0_18px_40px_rgba(15,23,42,0.06)]">
                    <p className="text-[10px] font-black uppercase tracking-[0.24em] text-slate-400">Locked Roles</p>
                    <p className="mt-3 text-[2rem] font-black leading-none tracking-tighter text-slate-950 uppercase">{roles.filter((role) => role.isSystem).length}</p>
                </div>
                <div className="rounded-[28px] border border-slate-200/70 bg-white/90 p-6 shadow-[0_18px_40px_rgba(15,23,42,0.06)]">
                    <p className="text-[10px] font-black uppercase tracking-[0.24em] text-slate-400">Permissions</p>
                    <p className="mt-3 text-[2rem] font-black leading-none tracking-tighter text-slate-950 uppercase">{permissions.length}</p>
                </div>
            </div>

            <div className="overflow-hidden rounded-[36px] border border-slate-200/70 bg-white/90 shadow-[0_18px_45px_rgba(15,23,42,0.06)] ring-1 ring-white/60">
                <div className="flex flex-col gap-5 border-b border-slate-100 bg-[linear-gradient(180deg,rgba(248,250,252,0.95),rgba(255,255,255,0.7))] px-8 py-7 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                        <p className="mb-2 text-[10px] font-black uppercase tracking-[0.28em] text-teal-600">All Roles</p>
                        <h2 className="text-2xl font-black uppercase tracking-tighter text-slate-950">Role List</h2>
                    </div>
                    <p className="max-w-xl text-sm font-medium leading-7 text-slate-500">
                        See every role in one place. System roles stay locked, and custom roles can be edited or deleted.
                    </p>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="border-b border-slate-100 bg-slate-50/90 text-[10px] font-black uppercase tracking-[0.24em] text-slate-400">
                            <tr>
                                <th className="px-8 py-5">Role Name</th>
                                <th className="px-8 py-5">Permissions</th>
                                <th className="px-8 py-5 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100/80">
                            {loading ? (
                                Array.from({ length: 4 }).map((_, index) => (
                                    <tr key={index} className="animate-pulse bg-white">
                                        <td className="px-8 py-6">
                                            <div className="h-5 w-40 rounded-full bg-slate-100" />
                                            <div className="mt-3 h-4 w-56 rounded-full bg-slate-100" />
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="flex flex-wrap gap-2">
                                                <div className="h-7 w-24 rounded-full bg-slate-100" />
                                                <div className="h-7 w-28 rounded-full bg-slate-100" />
                                                <div className="h-7 w-20 rounded-full bg-slate-100" />
                                            </div>
                                        </td>
                                        <td className="px-8 py-6">
                                            <div className="ml-auto h-10 w-24 rounded-full bg-slate-100" />
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                roles.map((role, index) => (
                                    <tr key={role._id} className={`group transition-all duration-200 hover:bg-teal-50/35 ${index % 2 === 0 ? 'bg-white' : 'bg-slate-50/30'}`}>
                                        <td className="px-8 py-6 align-top">
                                            <div className="flex items-start gap-4">
                                                <div className={`mt-1 flex h-12 w-12 items-center justify-center rounded-2xl border shadow-inner ${role.isSystem ? 'border-amber-100 bg-amber-50 text-amber-500' : 'border-teal-100 bg-teal-50 text-teal-600'}`}>
                                                    {role.isSystem ? <Lock className="h-5 w-5" /> : <Settings2 className="h-5 w-5" />}
                                                </div>
                                                <div>
                                                    <div className="flex flex-wrap items-center gap-3">
                                                        <p className="text-[13px] font-black uppercase tracking-tight text-slate-950">{role.name}</p>
                                                        <span className={`rounded-full px-3 py-1 text-[9px] font-black uppercase tracking-[0.18em] ${role.isSystem ? 'border border-amber-200 bg-amber-50 text-amber-600' : 'border border-teal-200 bg-teal-50 text-teal-600'}`}>
                                                            {role.isSystem ? 'Locked' : 'Custom'}
                                                        </span>
                                                    </div>
                                                    <p className="mt-2 max-w-sm text-sm font-medium leading-6 text-slate-500">
                                                        {role.description || 'No description added yet.'}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 align-top">
                                            <div className="flex max-w-3xl flex-wrap gap-2">
                                                {role.permissions?.length ? role.permissions.map((permission) => (
                                                    <span
                                                        key={permission}
                                                        className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-[9px] font-black uppercase tracking-[0.16em] text-slate-600"
                                                    >
                                                        {permission.replace(/_/g, ' ')}
                                                    </span>
                                                )) : (
                                                    <span className="text-sm font-medium text-slate-400">No permissions added</span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-8 py-6 align-top text-right">
                                            <div className="flex justify-end gap-3">
                                                <button
                                                    onClick={() => handleOpenModal(role)}
                                                    className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-500 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-teal-200 hover:bg-teal-50 hover:text-teal-600"
                                                    title="Edit role"
                                                >
                                                    <Edit2 className="h-4 w-4" />
                                                </button>
                                                {!role.isSystem && (
                                                    <button
                                                        onClick={() => handleDelete(role)}
                                                        className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-rose-200 bg-white text-rose-500 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-rose-50 hover:text-rose-600"
                                                        title="Delete role"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[rgba(15,23,42,0.42)] p-4 backdrop-blur-md">
                    <div className="relative w-full max-w-4xl overflow-hidden rounded-[36px] border border-white/70 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(248,250,252,0.94))] shadow-[0_32px_80px_rgba(15,23,42,0.22)]">
                        <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(circle_at_top_left,rgba(45,212,191,0.18),transparent_55%),radial-gradient(circle_at_top_right,rgba(15,23,42,0.08),transparent_50%)]" />
                        <form onSubmit={handleSubmit} className="relative">
                            <div className="flex items-start justify-between gap-6 border-b border-slate-100 px-8 py-8">
                                <div>
                                    <p className="mb-3 text-[10px] font-black uppercase tracking-[0.32em] text-teal-600">
                                        {editingRole ? 'Edit Role' : 'Create Role'}
                                    </p>
                                    <h2 className="text-[34px] font-black leading-none tracking-tighter text-slate-950">
                                        {editingRole ? `Edit ${editingRole.name.toUpperCase()}` : 'Create New Role'}
                                    </h2>
                                    <p className="mt-4 max-w-2xl text-sm font-medium leading-7 text-slate-500">
                                        Add a role name, a short description, and choose the permissions it should have.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-400 shadow-sm transition-all hover:border-slate-300 hover:text-slate-600"
                                >
                                    <X className="h-5 w-5" />
                                </button>
                            </div>

                            <div className="max-h-[68vh] overflow-y-auto px-8 py-8">
                                <div className="grid gap-6 md:grid-cols-2">
                                    <div className="rounded-[28px] border border-slate-200/70 bg-white/80 p-6 shadow-[0_12px_30px_rgba(15,23,42,0.04)]">
                                        <label className="mb-3 block text-[10px] font-black uppercase tracking-[0.28em] text-slate-400">Role Name</label>
                                        <input
                                            type="text"
                                            disabled={editingRole?.isSystem}
                                            value={formData.name}
                                            onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
                                            placeholder="e.g. moderator"
                                            className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 text-sm font-semibold text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-teal-300 focus:bg-white focus:ring-4 focus:ring-teal-500/10 disabled:cursor-not-allowed disabled:opacity-60"
                                            required
                                        />
                                    </div>

                                    <div className="rounded-[28px] border border-slate-200/70 bg-white/80 p-6 shadow-[0_12px_30px_rgba(15,23,42,0.04)]">
                                        <label className="mb-3 block text-[10px] font-black uppercase tracking-[0.28em] text-slate-400">Description</label>
                                        <input
                                            type="text"
                                            value={formData.description}
                                            onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                                            placeholder="Write a short description"
                                            className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 text-sm font-semibold text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-teal-300 focus:bg-white focus:ring-4 focus:ring-teal-500/10"
                                        />
                                    </div>
                                </div>

                                <div className="mt-8 rounded-[32px] border border-slate-200/70 bg-white/85 p-6 shadow-[0_16px_36px_rgba(15,23,42,0.05)]">
                                    <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-teal-600">Choose Permissions</p>
                                                <Info className="h-4 w-4 text-teal-500" />
                                            </div>
                                            <p className="mt-3 max-w-2xl text-sm font-medium leading-7 text-slate-500">
                                                Choose what this role can do across users, internships, blogs, logs, assessments, and CV tools.
                                            </p>
                                        </div>
                                        <div className="inline-flex items-center gap-2 rounded-full border border-teal-100 bg-teal-50 px-4 py-2 text-[10px] font-black uppercase tracking-[0.18em] text-teal-700">
                                            <Sparkles className="h-4 w-4" />
                                            {formData.permissions.length} Chosen
                                        </div>
                                    </div>

                                    <div className="grid gap-4 md:grid-cols-2">
                                        {permissions.map((perm) => {
                                            const selected = formData.permissions.includes(perm.value);

                                            return (
                                                <button
                                                    key={perm.value}
                                                    type="button"
                                                    onClick={() => handlePermissionToggle(perm.value)}
                                                    className={`rounded-[24px] border p-5 text-left transition-all duration-200 ${
                                                        selected
                                                            ? 'border-teal-200 bg-teal-50/90 shadow-[0_16px_30px_rgba(20,184,166,0.1)]'
                                                            : 'border-slate-200 bg-slate-50/75 hover:border-slate-300 hover:bg-white'
                                                    }`}
                                                >
                                                    <div className="flex items-start gap-4">
                                                        <div
                                                            className={`mt-0.5 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-lg border transition-all ${
                                                                selected
                                                                    ? 'border-teal-500 bg-teal-500 text-white'
                                                                    : 'border-slate-300 bg-white text-transparent'
                                                            }`}
                                                        >
                                                            <Check className="h-3.5 w-3.5" />
                                                        </div>
                                                        <div className="min-w-0">
                                                            <p className={`text-[11px] font-black uppercase tracking-[0.16em] ${selected ? 'text-slate-950' : 'text-slate-700'}`}>
                                                                {perm.label}
                                                            </p>
                                                            <p className="mt-2 text-sm font-medium leading-6 text-slate-500">
                                                                {perm.description}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center justify-between gap-4 border-t border-slate-100 bg-slate-50/80 px-8 py-6">
                                <p className="text-[10px] font-black uppercase tracking-[0.24em] text-slate-400">
                                    Changes will update role access
                                </p>
                                <div className="flex items-center gap-3">
                                    <button
                                        type="button"
                                        onClick={() => setIsModalOpen(false)}
                                        className="rounded-2xl px-6 py-3 text-[10px] font-black uppercase tracking-[0.18em] text-slate-500 transition-colors hover:text-slate-700"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="inline-flex items-center gap-2 rounded-2xl bg-teal-500 px-6 py-3 text-[10px] font-black uppercase tracking-[0.18em] text-white shadow-[0_16px_28px_rgba(20,184,166,0.24)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-teal-600 active:translate-y-0"
                                    >
                                        <Save className="h-4 w-4" />
                                        {editingRole ? 'Update Role' : 'Create Role'}
                                    </button>
                                </div>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default RoleManagement;
