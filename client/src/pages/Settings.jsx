import React, { useEffect, useState } from 'react';
import { getProfile, resolveAssetUrl, updateProfile as saveProfile, uploadPhoto } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { notifyError, notifyLoading, notifySuccess, updateToastToError, updateToastToSuccess } from '../utils/toast';

const emptyForm = {
    name: '',
    email: '',
    phone: '',
    location: '',
    headline: '',
    bio: '',
};

const Settings = () => {
    const { user, updateUser } = useAuth();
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
                    location: data.location || '',
                    headline: data.headline || '',
                    bio: data.bio || '',
                });
            } catch (error) {
                notifyError('Unable to load the admin profile right now.', 'Profile load failed');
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
                headline: form.headline,
                bio: form.bio,
                profilePicture,
            });

            setForm((current) => ({
                ...current,
                name: data.name || current.name,
                email: data.email || current.email,
                phone: data.phone || '',
                location: data.location || '',
                headline: data.headline || '',
                bio: data.bio || '',
            }));
            setProfilePicture(data.profilePicture || '');

            updateUser({
                name: data.name,
                phone: data.phone,
                profilePicture: data.profilePicture,
            });

            notifySuccess('Admin profile details were updated successfully.', 'Profile saved');
        } catch (error) {
            notifyError(error.response?.data?.message || 'Unable to save the admin profile right now.', 'Save failed');
        } finally {
            setSaving(false);
        }
    };

    const handlePhotoChange = async (event) => {
        const file = event.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            notifyError('Please choose an image file for the admin profile photo.', 'Invalid file');
            event.target.value = '';
            return;
        }

        const toastId = notifyLoading('Uploading admin profile photo...', 'Please wait');

        try {
            const dataUrl = await fileToDataUrl(file);
            const { data } = await uploadPhoto({ profilePicture: dataUrl });
            setProfilePicture(data.profilePicture || '');
            updateUser({ profilePicture: data.profilePicture });
            updateToastToSuccess(toastId, 'Admin profile photo updated.', 'Photo saved');
        } catch (error) {
            updateToastToError(toastId, error.response?.data?.message || 'Unable to upload admin profile photo right now.', 'Upload failed');
        } finally {
            event.target.value = '';
        }
    };

    if (loading) {
        return (
            <div className="rounded-[40px] border border-slate-100 bg-white p-16 text-center text-sm font-black uppercase tracking-[0.2em] text-slate-400">
                Loading admin profile...
            </div>
        );
    }

    return (
        <div className="w-full animate-in fade-in duration-700">
            <div className="mb-10">
                <h1 className="text-5xl font-black text-slate-900 tracking-tighter leading-none uppercase">Admin Profile</h1>
                <p className="mt-3 text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Real account profile details and profile management</p>
            </div>

            <form onSubmit={handleSave} className="rounded-[40px] border border-slate-100 bg-white p-8 shadow-sm">
                <div className="grid gap-8 xl:grid-cols-[280px_minmax(0,1fr)]">
                    <div className="rounded-[32px] border border-slate-100 bg-slate-50 p-6">
                        <p className="text-[10px] font-black uppercase tracking-[0.24em] text-teal-700">Admin Profile</p>
                        <div className="mt-6 flex flex-col items-center text-center">
                            <div className="h-36 w-36 overflow-hidden rounded-[32px] border-4 border-white bg-slate-200 shadow-xl">
                                {profilePicture ? (
                                    <img src={resolveAssetUrl(profilePicture)} alt={form.name || 'Admin profile'} className="h-full w-full object-cover" />
                                ) : (
                                    <div className="flex h-full w-full items-center justify-center text-4xl font-black text-slate-500">
                                        {(form.name || user?.name || 'A').charAt(0).toUpperCase()}
                                    </div>
                                )}
                            </div>

                            <label className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-slate-900 px-5 py-3 text-[10px] font-black uppercase tracking-[0.18em] text-white transition-all hover:bg-black">
                                <span className="material-symbols-outlined text-[18px]">photo_camera</span>
                                Change Photo
                                <input type="file" accept="image/*" className="hidden" onChange={handlePhotoChange} />
                            </label>

                            <p className="mt-6 text-xl font-black uppercase tracking-tight text-slate-900">{form.name || 'Admin User'}</p>
                            <p className="mt-2 text-[10px] font-black uppercase tracking-[0.22em] text-slate-400">{user?.role || 'admin'}</p>
                        </div>
                    </div>

                    <div className="space-y-8">
                        <div>
                            <h2 className="text-xl font-black uppercase tracking-tight text-slate-900">Account Details</h2>
                            <p className="mt-2 text-sm font-semibold text-slate-500">Update the real admin information used across the dashboard header and settings.</p>
                        </div>

                        <div className="grid gap-5 md:grid-cols-2">
                            <Field label="Full Name" name="name" value={form.name} onChange={handleChange} placeholder="Enter admin name" />
                            <Field label="Email Address" name="email" value={form.email} onChange={handleChange} placeholder="Email address" readOnly />
                            <Field label="Phone Number" name="phone" value={form.phone} onChange={handleChange} placeholder="Add contact number" />
                            <Field label="Location" name="location" value={form.location} onChange={handleChange} placeholder="Add admin location" />
                            <Field label="Professional Headline" name="headline" value={form.headline} onChange={handleChange} placeholder="Platform administrator headline" className="md:col-span-2" />
                            <TextAreaField label="About / Bio" name="bio" value={form.bio} onChange={handleChange} placeholder="Add a short admin bio or responsibility note" className="md:col-span-2" />
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[28px] border border-slate-100 bg-slate-50 px-6 py-5">
                            <div>
                                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-500">Connected Setting</p>
                                <p className="mt-2 text-sm font-semibold text-slate-700">This page saves real admin profile data to MongoDB.</p>
                            </div>
                            <button
                                type="submit"
                                disabled={saving}
                                className="inline-flex min-w-[180px] items-center justify-center rounded-2xl bg-teal-500 px-6 py-3.5 text-[10px] font-black uppercase tracking-[0.18em] text-white shadow-lg shadow-teal-500/20 transition-all hover:bg-teal-600 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {saving ? 'Saving...' : 'Update Profile'}
                            </button>
                        </div>
                    </div>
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

const TextAreaField = ({ label, className = '', ...props }) => (
    <div className={className}>
        <label className="mb-2 block text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">{label}</label>
        <textarea
            {...props}
            rows={6}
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

export default Settings;
