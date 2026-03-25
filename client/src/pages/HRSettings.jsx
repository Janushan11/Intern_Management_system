import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getProfile, resolveAssetUrl, updateProfile as saveProfile, uploadPhoto } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { notifyError, notifyLoading, notifySuccess, updateToastToError, updateToastToSuccess } from '../utils/toast';

const emptyForm = {
    name: '',
    email: '',
    phone: '',
    location: '',
    organization: '',
    department: '',
    hrDepartment: '',
    jobTitle: '',
    headline: '',
    bio: '',
    companyAddress: '',
    industryType: '',
    linkedin: '',
};

const quickActions = [
    { label: 'Workspace', icon: 'dashboard', to: '/hr' },
    { label: 'HR Profile', icon: 'person', active: true },
    { label: 'Logout / Terminate Session', icon: 'logout', intent: 'danger' },
];

const HRSettings = () => {
    const navigate = useNavigate();
    const { user, updateUser, logout } = useAuth();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [profilePicture, setProfilePicture] = useState('');
    const [form, setForm] = useState(emptyForm);

    useEffect(() => {
        const loadProfile = async () => {
            try {
                const { data } = await getProfile();
                setProfilePicture(data.profilePicture || '');
                setForm({
                    name: data.name || '',
                    email: data.email || '',
                    phone: data.phone || '',
                    location: data.location || data.workLocation || '',
                    organization: data.organization || '',
                    department: data.department || '',
                    hrDepartment: data.hrDepartment || '',
                    jobTitle: data.jobTitle || '',
                    headline: data.headline || '',
                    bio: data.bio || '',
                    companyAddress: data.companyAddress || '',
                    industryType: data.industryType || '',
                    linkedin: data.socialLinks?.linkedin || '',
                });
            } catch (error) {
                notifyError('Unable to load the HR profile right now.', 'Profile load failed');
            } finally {
                setLoading(false);
            }
        };

        loadProfile();
    }, []);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setForm((current) => ({ ...current, [name]: value }));
    };

    const handleSave = async (event) => {
        event.preventDefault();
        setSaving(true);

        try {
            const { data } = await saveProfile({
                name: form.name,
                phone: form.phone,
                location: form.location,
                workLocation: form.location,
                organization: form.organization,
                department: form.department,
                hrDepartment: form.hrDepartment,
                jobTitle: form.jobTitle,
                headline: form.headline,
                bio: form.bio,
                companyAddress: form.companyAddress,
                industryType: form.industryType,
                socialLinks: {
                    linkedin: form.linkedin,
                },
                profilePicture,
            });

            setForm((current) => ({
                ...current,
                name: data.name || current.name,
                email: data.email || current.email,
                phone: data.phone || '',
                location: data.location || data.workLocation || '',
                organization: data.organization || '',
                department: data.department || '',
                hrDepartment: data.hrDepartment || '',
                jobTitle: data.jobTitle || '',
                headline: data.headline || '',
                bio: data.bio || '',
                companyAddress: data.companyAddress || '',
                industryType: data.industryType || '',
                linkedin: data.socialLinks?.linkedin || '',
            }));
            setProfilePicture(data.profilePicture || '');

            updateUser({
                name: data.name,
                phone: data.phone,
                profilePicture: data.profilePicture,
                organization: data.organization,
                jobTitle: data.jobTitle,
            });

            notifySuccess('HR profile details were updated successfully.', 'Profile saved');
        } catch (error) {
            notifyError(error.response?.data?.message || 'Unable to save the HR profile right now.', 'Save failed');
        } finally {
            setSaving(false);
        }
    };

    const handlePhotoChange = async (event) => {
        const file = event.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            notifyError('Please choose an image file for the HR profile photo.', 'Invalid file');
            event.target.value = '';
            return;
        }

        const toastId = notifyLoading('Uploading HR profile photo...', 'Please wait');

        try {
            const dataUrl = await fileToDataUrl(file);
            const { data } = await uploadPhoto({ profilePicture: dataUrl });
            setProfilePicture(data.profilePicture || '');
            updateUser({ profilePicture: data.profilePicture });
            updateToastToSuccess(toastId, 'HR profile photo updated.', 'Photo saved');
        } catch (error) {
            updateToastToError(toastId, error.response?.data?.message || 'Unable to upload HR profile photo right now.', 'Upload failed');
        } finally {
            event.target.value = '';
        }
    };

    const handleTerminate = () => {
        logout();
        navigate('/', { replace: true });
    };

    if (loading) {
        return (
            <div className="rounded-[40px] border border-slate-100 bg-white p-16 text-center text-sm font-black uppercase tracking-[0.2em] text-slate-400 shadow-sm">
                Loading HR profile...
            </div>
        );
    }

    return (
        <div className="w-full animate-in fade-in duration-700">
            <div className="mb-10">
                <h1 className="text-5xl font-black leading-none tracking-tighter text-slate-900 uppercase">HR Profile</h1>
                <p className="mt-3 text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Human resource profile details and account management</p>
            </div>

            <form onSubmit={handleSave} className="rounded-[40px] border border-slate-100 bg-white p-8 shadow-sm">
                <div className="grid gap-8 xl:grid-cols-[280px_minmax(0,1fr)_260px]">
                    <div className="rounded-[32px] border border-slate-100 bg-slate-50 p-6">
                        <p className="text-[10px] font-black uppercase tracking-[0.24em] text-teal-700">HR Profile</p>
                        <div className="mt-6 flex flex-col items-center text-center">
                            <div className="h-36 w-36 overflow-hidden rounded-[32px] border-4 border-white bg-slate-200 shadow-xl">
                                {profilePicture ? (
                                    <img src={resolveAssetUrl(profilePicture)} alt={form.name || 'HR profile'} className="h-full w-full object-cover" />
                                ) : (
                                    <div className="flex h-full w-full items-center justify-center text-4xl font-black text-slate-500">
                                        {(form.name || user?.name || 'H').charAt(0).toUpperCase()}
                                    </div>
                                )}
                            </div>

                            <label className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-slate-900 px-5 py-3 text-[10px] font-black uppercase tracking-[0.18em] text-white transition-all hover:bg-black">
                                <span className="material-symbols-outlined text-[18px]">photo_camera</span>
                                Change Photo
                                <input type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
                            </label>

                            <p className="mt-6 text-xl font-black uppercase tracking-tight text-slate-900">{form.name || 'HR User'}</p>
                            <p className="mt-2 text-[10px] font-black uppercase tracking-[0.22em] text-slate-400">{form.jobTitle || 'HR MANAGER'}</p>
                        </div>
                    </div>

                    <div className="space-y-8">
                        <div id="hr-account-details">
                            <h2 className="text-xl font-black uppercase tracking-tight text-slate-900">HR Account Details</h2>
                            <p className="mt-2 text-sm font-semibold text-slate-500">Update the HR profile information used across the HR dashboard and company features.</p>
                        </div>

                        <div className="grid gap-5 md:grid-cols-2">
                            <Field label="Full Name" name="name" value={form.name} onChange={handleChange} placeholder="Enter HR name" />
                            <Field label="Email Address" name="email" value={form.email} onChange={handleChange} placeholder="Email address" readOnly />
                            <Field label="Phone Number" name="phone" value={form.phone} onChange={handleChange} placeholder="Add contact number" />
                            <Field label="Location" name="location" value={form.location} onChange={handleChange} placeholder="Add work location" />
                            <Field label="Company Name" name="organization" value={form.organization} onChange={handleChange} placeholder="Add company name" />
                            <Field label="Department" name="department" value={form.department} onChange={handleChange} placeholder="Add department" />
                            <Field label="HR Division" name="hrDepartment" value={form.hrDepartment} onChange={handleChange} placeholder="Talent acquisition / people operations" />
                            <Field label="Job Title / Position" name="jobTitle" value={form.jobTitle} onChange={handleChange} placeholder="HR manager / HR executive" />
                            <Field label="Professional Headline" name="headline" value={form.headline} onChange={handleChange} placeholder="Hiring and people operations headline" className="md:col-span-2" />
                            <TextAreaField label="About / Bio" name="bio" value={form.bio} onChange={handleChange} placeholder="Add a short HR bio or responsibility summary" className="md:col-span-2" />
                            <TextAreaField label="Company Address" name="companyAddress" value={form.companyAddress} onChange={handleChange} placeholder="Add company office address" className="md:col-span-2" rows={4} />
                            <Field label="Industry Type" name="industryType" value={form.industryType} onChange={handleChange} placeholder="Technology / Finance / Healthcare" />
                            <Field label="LinkedIn Profile (Optional)" name="linkedin" value={form.linkedin} onChange={handleChange} placeholder="https://www.linkedin.com/in/hr-profile" />
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[28px] border border-slate-100 bg-slate-50 px-6 py-5">
                            <div>
                                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-500">Connected Setting</p>
                                <p className="mt-2 text-sm font-semibold text-slate-700">This page saves HR profile data using the same real profile flow as the admin settings page.</p>
                            </div>
                            <button
                                type="submit"
                                disabled={saving}
                                className="inline-flex min-w-[210px] items-center justify-center rounded-2xl bg-teal-500 px-6 py-3.5 text-[10px] font-black uppercase tracking-[0.18em] text-white shadow-lg shadow-teal-500/20 transition-all hover:bg-teal-600 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {saving ? 'Saving...' : 'Update HR Profile'}
                            </button>
                        </div>
                    </div>

                    <aside className="rounded-[32px] border border-slate-100 bg-slate-50 p-6">
                        <p className="text-[10px] font-black uppercase tracking-[0.24em] text-slate-400">Quick Access</p>
                        <div className="mt-5 space-y-3">
                            {quickActions.map((item) => {
                                const baseClass = `flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left text-[10px] font-black uppercase tracking-[0.18em] transition-all ${item.active
                                    ? 'border-teal-200 bg-teal-50 text-teal-700 shadow-sm'
                                    : item.intent === 'danger'
                                        ? 'border-rose-200 bg-white text-rose-500 hover:bg-rose-50'
                                        : 'border-slate-200 bg-white text-slate-600 hover:border-teal-200 hover:bg-teal-50 hover:text-teal-700'
                                    }`;

                                if (item.intent === 'danger') {
                                    return (
                                        <button key={item.label} type="button" onClick={handleTerminate} className={baseClass}>
                                            <span className="material-symbols-outlined text-[18px]">{item.icon}</span>
                                            {item.label}
                                        </button>
                                    );
                                }

                                if (item.anchor) {
                                    return (
                                        <a key={item.label} href={item.anchor} className={baseClass}>
                                            <span className="material-symbols-outlined text-[18px]">{item.icon}</span>
                                            {item.label}
                                        </a>
                                    );
                                }

                                return (
                                    <Link key={item.label} to={item.to || '/hr'} className={baseClass}>
                                        <span className="material-symbols-outlined text-[18px]">{item.icon}</span>
                                        {item.label}
                                    </Link>
                                );
                            })}
                        </div>

                        <div className="mt-6 rounded-[24px] border border-slate-200 bg-white px-5 py-5 shadow-sm">
                            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-teal-700">Workspace Status</p>
                            <p className="mt-3 text-sm font-semibold leading-6 text-slate-600">
                                Your HR account settings are connected to the same profile service used across hiring dashboard features and company-facing workflows.
                            </p>
                        </div>
                    </aside>
                </div>
            </form>
        </div>
    );
};

const Field = ({ label, className = '', ...props }) => (
    <div className={className}>
        <label className="mb-2 block text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">{label}</label>
        <input
            {...props}
            className={`w-full rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 text-sm font-semibold text-slate-800 outline-none transition-all focus:border-teal-300 focus:bg-white ${props.readOnly ? 'cursor-not-allowed opacity-80' : ''}`}
        />
    </div>
);

const TextAreaField = ({ label, className = '', rows = 6, ...props }) => (
    <div className={className}>
        <label className="mb-2 block text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">{label}</label>
        <textarea
            {...props}
            rows={rows}
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 text-sm font-semibold text-slate-800 outline-none transition-all focus:border-teal-300 focus:bg-white"
        />
    </div>
);

const fileToDataUrl = (file) =>
    new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed to read image file'));
        reader.readAsDataURL(file);
    });

export default HRSettings;
