import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getProfile, updateProfile, uploadPhoto, uploadCV } from '../services/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Badge } from '../components/ui/badge';
import { User, Mail, Phone, FileText, Plus, X, Camera, Upload, Loader2, CheckCircle2 } from 'lucide-react';
import { dismissToast, notifyError, notifyLoading, notifySuccess } from '../utils/toast';

export default function ProfilePage() {
    const { user, updateUser } = useAuth();
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [editing, setEditing] = useState(false);
    const [profileData, setProfileData] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        bio: '',
        skills: [],
        github: '',
        linkedin: ''
    });
    const [newSkill, setNewSkill] = useState('');

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const { data } = await getProfile();
            setProfileData(data);
            setFormData({
                name: data.name || '',
                phone: data.phone || '',
                bio: data.bio || '',
                skills: data.skills || [],
                github: data.socialLinks?.github || '',
                linkedin: data.socialLinks?.linkedin || ''
            });
        } catch (error) {
            notifyError('We could not load your profile details.', 'Profile load failed');
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const payload = {
                name: formData.name,
                phone: formData.phone,
                bio: formData.bio,
                skills: formData.skills,
                socialLinks: {
                    github: formData.github,
                    linkedin: formData.linkedin,
                },
            };
            const { data } = await updateProfile(payload);
            setProfileData(data);
            updateUser(data); // Update AuthContext
            setEditing(false);
            notifySuccess('Your profile details were saved successfully.', 'Profile updated');
        } catch (error) {
            notifyError(error.response?.data?.message || 'Update failed', 'Profile update failed');
        } finally {
            setSubmitting(false);
        }
    };

    const handlePhotoUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const fData = new FormData();
        fData.append('photo', file);

        const toastId = notifyLoading('Uploading your new profile photo.', 'Uploading photo');
        try {
            const { data } = await uploadPhoto(fData);
            setProfileData(prev => ({ ...prev, profilePicture: data.profilePicture }));
            updateUser({ profilePicture: data.profilePicture });
            updateToastState(toastId, 'success', 'Your profile photo is now live.', 'Photo updated');
        } catch (error) {
            updateToastState(toastId, 'error', 'Photo upload failed', 'Upload failed');
        }
    };

    const handleCVUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const fData = new FormData();
        fData.append('cv', file);

        const toastId = notifyLoading('Uploading your latest CV.', 'Uploading CV');
        try {
            const { data } = await uploadCV(fData);
            setProfileData(prev => ({ ...prev, cvPath: data.cvPath }));
            updateToastState(toastId, 'success', 'Your CV was uploaded successfully.', 'CV updated');
        } catch (error) {
            updateToastState(toastId, 'error', 'CV upload failed', 'Upload failed');
        }
    };

    const updateToastState = (toastId, type, message, title) => {
        dismissToast(toastId);
        if (type === 'success') {
            notifySuccess(message, title);
            return;
        }

        notifyError(message, title);
    };

    const addSkill = () => {
        if (newSkill.trim() && !formData.skills.includes(newSkill.trim())) {
            setFormData({ ...formData, skills: [...formData.skills, newSkill.trim()] });
            setNewSkill('');
        }
    };

    const removeSkill = (skill) => {
        setFormData({ ...formData, skills: formData.skills.filter((s) => s !== skill) });
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <Loader2 className="h-10 w-10 animate-spin text-brand-primary" />
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-700">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row items-center gap-8 bg-white p-8 rounded-[32px] border border-slate-100 shadow-sm">
                <div className="relative group">
                    <div className="w-32 h-32 rounded-[24px] bg-slate-100 overflow-hidden border-4 border-white shadow-xl">
                        {profileData?.profilePicture ? (
                            <img 
                                src={`http://localhost:5000/${profileData.profilePicture}`} 
                                alt="Profile" 
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-3xl font-bold text-slate-300">
                                {profileData?.name?.charAt(0).toUpperCase()}
                            </div>
                        )}
                    </div>
                    <label className="absolute -bottom-2 -right-2 w-10 h-10 bg-brand-primary text-white rounded-xl flex items-center justify-center cursor-pointer shadow-lg hover:scale-110 transition-transform">
                        <Camera className="h-5 w-5" />
                        <input type="file" className="hidden" accept="image/*" onChange={handlePhotoUpload} />
                    </label>
                </div>
                <div className="flex-1 text-center md:text-left">
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight uppercase mb-1">
                        {profileData?.name}
                    </h1>
                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mt-2">
                        <Badge variant="outline" className="bg-slate-50 border-slate-200 text-slate-500 font-bold px-3 py-1">
                            {profileData?.role?.toUpperCase()}
                        </Badge>
                        <div className="flex items-center gap-2 text-slate-400 text-sm font-medium">
                            <Mail className="h-4 w-4" />
                            {profileData?.email}
                        </div>
                    </div>
                </div>
                <Button 
                    onClick={() => setEditing(!editing)}
                    variant={editing ? "outline" : "default"}
                    className={!editing ? "bg-slate-900 hover:bg-slate-800 rounded-2xl px-8" : "rounded-2xl px-8"}
                >
                    {editing ? 'View Profile' : 'Edit Profile'}
                </Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Content Area */}
                <div className="lg:col-span-2 space-y-8">
                    {editing ? (
                        <Card className="rounded-[32px] border-slate-100 overflow-hidden shadow-sm">
                            <CardHeader className="bg-slate-50/50 border-b border-slate-100 p-8">
                                <CardTitle className="text-xl font-black uppercase tracking-tight">Modify Identity</CardTitle>
                                <CardDescription className="font-medium">Update your core profile information and professional persona.</CardDescription>
                            </CardHeader>
                            <CardContent className="p-8">
                                <form onSubmit={handleUpdateProfile} className="space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Full Name</Label>
                                            <Input 
                                                value={formData.name}
                                                onChange={(e) => setFormData({...formData, name: e.target.value})}
                                                className="rounded-xl bg-slate-50 border-none focus:ring-4 focus:ring-brand-primary/10"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Phone Connection</Label>
                                            <Input 
                                                value={formData.phone}
                                                onChange={(e) => setFormData({...formData, phone: e.target.value})}
                                                className="rounded-xl bg-slate-50 border-none focus:ring-4 focus:ring-brand-primary/10"
                                            />
                                        </div>
                                    </div>
                                    
                                    <div className="space-y-2">
                                        <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Personal Bio</Label>
                                        <Textarea 
                                            value={formData.bio}
                                            onChange={(e) => setFormData({...formData, bio: e.target.value})}
                                            rows={4}
                                            className="rounded-2xl bg-slate-50 border-none focus:ring-4 focus:ring-brand-primary/10 resize-none"
                                            placeholder="Introduce your skills and mission..."
                                        />
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">GitHub Profile</Label>
                                            <Input 
                                                value={formData.github}
                                                onChange={(e) => setFormData({...formData, github: e.target.value})}
                                                className="rounded-xl bg-slate-50 border-none placeholder:text-slate-300"
                                                placeholder="github.com/username"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">LinkedIn Profile</Label>
                                            <Input 
                                                value={formData.linkedin}
                                                onChange={(e) => setFormData({...formData, linkedin: e.target.value})}
                                                className="rounded-xl bg-slate-50 border-none placeholder:text-slate-300"
                                                placeholder="linkedin.com/in/username"
                                            />
                                        </div>
                                    </div>

                                    <div className="flex justify-end gap-3 pt-4">
                                        <Button 
                                            type="submit" 
                                            disabled={submitting}
                                            className="bg-brand-primary hover:bg-[#13A97D] text-white rounded-2xl px-10 shadow-lg shadow-brand-primary/20"
                                        >
                                            {submitting ? 'Propagating Changes...' : 'Save Profile'}
                                        </Button>
                                    </div>
                                </form>
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="space-y-8">
                            <Card className="rounded-[32px] border-slate-100 overflow-hidden shadow-sm">
                                <CardHeader className="p-8 pb-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400">
                                            <FileText className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <CardTitle className="text-lg font-black uppercase tracking-tight">About Me</CardTitle>
                                        </div>
                                    </div>
                                </CardHeader>
                                <CardContent className="p-8 pt-0">
                                    <p className="text-slate-600 font-medium leading-relaxed">
                                        {profileData?.bio || 'Establishing a professional presence. No bio provided yet.'}
                                    </p>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8 p-6 bg-slate-50 rounded-2xl">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 bg-white rounded-lg shadow-sm">
                                                <Phone className="h-4 w-4 text-brand-primary" />
                                            </div>
                                            <div>
                                                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Hotline</p>
                                                <p className="text-sm font-bold text-slate-700">{profileData?.phone || 'N/A'}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 bg-white rounded-lg shadow-sm">
                                                <span className="material-symbols-outlined text-[18px] text-brand-primary">share</span>
                                            </div>
                                            <div className="flex gap-3">
                                                {profileData?.socialLinks?.github && <a href={`https://${profileData.socialLinks.github}`} target="_blank" rel="noreferrer" className="text-xs font-bold text-slate-500 hover:text-brand-primary transition-colors">GITHUB</a>}
                                                {profileData?.socialLinks?.linkedin && <a href={`https://${profileData.socialLinks.linkedin}`} target="_blank" rel="noreferrer" className="text-xs font-bold text-slate-500 hover:text-brand-primary transition-colors">LINKEDIN</a>}
                                                {!profileData?.socialLinks?.github && !profileData?.socialLinks?.linkedin && <p className="text-sm font-bold text-slate-400 italic">No social links</p>}
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    )}
                </div>

                {/* Sidebar area */}
                <div className="space-y-8">
                    {/* Skills Card */}
                    <Card className="rounded-[32px] border-slate-100 overflow-hidden shadow-sm">
                        <CardHeader className="p-8 pb-4">
                            <CardTitle className="text-lg font-black uppercase tracking-tight">Expertise Nodes</CardTitle>
                        </CardHeader>
                        <CardContent className="p-8 pt-0 space-y-6">
                            {editing && (
                                <div className="flex gap-2">
                                    <Input 
                                        placeholder="Add Skill..."
                                        value={newSkill}
                                        onChange={(e) => setNewSkill(e.target.value)}
                                        onKeyPress={(e) => e.key === 'Enter' && addSkill()}
                                        className="rounded-xl bg-slate-50 border-none"
                                    />
                                    <Button onClick={addSkill} size="icon" className="bg-brand-primary rounded-xl shrink-0"><Plus className="h-4 w-4" /></Button>
                                </div>
                            )}
                            <div className="flex flex-wrap gap-2">
                                {(editing ? formData.skills : profileData?.skills)?.map(skill => (
                                    <Badge key={skill} className="bg-slate-100 hover:bg-slate-200 text-slate-600 border-none rounded-lg px-3 py-1.5 flex items-center gap-2">
                                        {skill}
                                        {editing && <button onClick={() => removeSkill(skill)}><X className="h-3 w-3" /></button>}
                                    </Badge>
                                ))}
                                {(!editing && !profileData?.skills?.length) && <p className="text-sm font-medium text-slate-400 italic">No skills cataloged yet.</p>}
                            </div>
                        </CardContent>
                    </Card>

                    {/* CV Document Card */}
                    <Card className="rounded-[32px] border-slate-100 overflow-hidden shadow-sm bg-slate-900 text-white">
                        <CardHeader className="p-8 pb-4">
                            <CardTitle className="text-lg font-black uppercase tracking-tight">Professional CV</CardTitle>
                        </CardHeader>
                        <CardContent className="p-8 pt-0 space-y-6">
                            <div className="p-6 bg-white/5 border border-white/10 rounded-2xl text-center space-y-4">
                                <div className="w-12 h-12 bg-brand-primary/20 rounded-xl flex items-center justify-center mx-auto">
                                    <FileText className="h-6 w-6 text-brand-primary" />
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-white/80 line-clamp-1">{profileData?.cvPath || 'NO DOC ATTACHED'}</p>
                                    <p className="text-[10px] text-white/40 uppercase tracking-widest mt-1">Status: Verified</p>
                                </div>
                                <label className="block w-full">
                                    <div className="w-full py-3 bg-white text-slate-900 rounded-xl text-[10px] font-black uppercase tracking-widest cursor-pointer hover:bg-brand-primary hover:text-white transition-all">
                                        Update Document
                                    </div>
                                    <input type="file" className="hidden" accept=".pdf" onChange={handleCVUpload} />
                                </label>
                            </div>
                            {profileData?.cvPath && (
                                <a 
                                    href={`http://localhost:5000/${profileData.cvPath}`} 
                                    target="_blank" 
                                    rel="noreferrer"
                                    className="flex items-center justify-center gap-2 text-xs font-bold text-brand-primary hover:underline"
                                >
                                    <Upload className="h-3.5 w-3.5" /> View Current Document
                                </a>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
