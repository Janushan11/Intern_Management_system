import { useEffect, useMemo, useState } from 'react';
import { BellRing, Camera, FileText, GraduationCap, Loader2, MapPin, Pencil, Phone, Plus, Trash2, Upload, UserRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { dismissToast, notifyError, notifyLoading, notifySuccess } from '../utils/toast';
import { getMyApplications, getProfile, resolveAssetUrl, updateProfile, uploadCV, uploadPhoto } from '../services/api';

const blankEducation = () => ({ universityName: '', degree: '', department: '', startYear: '', endYear: '', gpa: '' });
const blankProject = () => ({ title: '', description: '', technologiesText: '', experience: '' });
const csv = (value) => (Array.isArray(value) ? value.join(', ') : '');
const splitCsv = (value) => String(value || '').split(',').map((item) => item.trim()).filter(Boolean);
const fileToDataUrl = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
});
const imageFileToCompressedDataUrl = (file, maxSize = 720, quality = 0.82) => new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
        const image = new Image();

        image.onload = () => {
            const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
            const width = Math.max(1, Math.round(image.width * scale));
            const height = Math.max(1, Math.round(image.height * scale));
            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');

            if (!context) {
                reject(new Error('Canvas is not supported in this browser'));
                return;
            }

            canvas.width = width;
            canvas.height = height;
            context.drawImage(image, 0, 0, width, height);

            resolve(canvas.toDataURL('image/jpeg', quality));
        };

        image.onerror = () => reject(new Error('Selected image could not be processed'));
        image.src = reader.result;
    };

    reader.onerror = () => reject(new Error('Selected image could not be read'));
    reader.readAsDataURL(file);
});

const shell = 'rounded-2xl border border-slate-200 bg-white p-6 shadow-sm';
const input = 'rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 outline-none transition focus:border-teal-400 focus:bg-white focus:ring-2 focus:ring-teal-500/10';
const label = 'text-[11px] font-semibold uppercase tracking-widest text-slate-400';

const Section = ({ title, subtitle, icon: Icon, children }) => (
    <section className={shell}>
        <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-600"><Icon className="h-4 w-4" /></div>
            <div>
                <h2 className="text-base font-bold text-slate-900">{title}</h2>
                <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>
            </div>
        </div>
        <div className="mt-5">{children}</div>
    </section>
);

const CardValue = ({ title, value, empty = 'Not added yet' }) => (
    <div className="rounded-xl border border-slate-100 bg-slate-50 px-4 py-3">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">{title}</p>
        <p className="mt-1.5 text-sm font-medium text-slate-700">{value || <span className="text-slate-400 italic">{empty}</span>}</p>
    </div>
);

export default function ProfilePage() {
    const { user, updateUser } = useAuth();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [editing, setEditing] = useState(false);
    const [profile, setProfile] = useState(null);
    const [form, setForm] = useState(null);
    const [applications, setApplications] = useState([]);

    useEffect(() => { loadProfile(); }, []);

    const normalize = (data) => ({
        ...data,
        socialLinks: { linkedin: data.socialLinks?.linkedin || '', github: data.socialLinks?.github || '', portfolio: data.socialLinks?.portfolio || '' },
        technicalSkillsText: csv(data.technicalSkills || data.skills || []),
        softSkillsText: csv(data.softSkills || []),
        toolsText: csv(data.tools || []),
        education: data.education?.length ? data.education : [blankEducation()],
        projects: data.projects?.length ? data.projects.map((item) => ({ ...item, technologiesText: csv(item.technologies) })) : [blankProject()],
        certificates: data.certificates || [],
        supportingDocuments: data.supportingDocuments || [],
    });

    const loadProfile = async () => {
        try {
            const [{ data: profileData }, appRes] = await Promise.all([
                getProfile(),
                user?.role === 'intern' ? getMyApplications() : Promise.resolve({ data: [] }),
            ]);
            const next = normalize(profileData);
            setProfile(next);
            setForm(next);
            setApplications(Array.isArray(appRes.data) ? appRes.data : []);
        } catch {
            notifyError('We could not load your profile details.', 'Profile load failed');
        } finally {
            setLoading(false);
        }
    };

    const messages = useMemo(
        () => applications.filter((item) => item.hrResponseMessage).sort((a, b) => new Date(b.respondedAt || b.updatedAt || 0) - new Date(a.respondedAt || a.updatedAt || 0)),
        [applications],
    );

    const setField = (field, value) => setForm((current) => ({ ...current, [field]: value }));
    const setSocial = (field, value) => setForm((current) => ({ ...current, socialLinks: { ...current.socialLinks, [field]: value } }));
    const setNested = (section, index, field, value) =>
        setForm((current) => ({ ...current, [section]: current[section].map((item, i) => (i === index ? { ...item, [field]: value } : item)) }));
    const addItem = (section, template) => setForm((current) => ({ ...current, [section]: [...current[section], template()] }));
    const removeItem = (section, index) => setForm((current) => ({ ...current, [section]: current[section].filter((_, i) => i !== index) }));

    const handleSave = async (event) => {
        event.preventDefault();
        setSaving(true);
        try {
            const payload = {
                name: form.name,
                phone: form.phone,
                location: form.location,
                university: form.university,
                degreeField: form.degreeField,
                yearOrSemester: form.yearOrSemester,
                headline: form.headline,
                bio: form.bio,
                careerObjective: form.careerObjective,
                internshipInterests: form.internshipInterests,
                socialLinks: form.socialLinks,
                technicalSkills: splitCsv(form.technicalSkillsText),
                softSkills: splitCsv(form.softSkillsText),
                tools: splitCsv(form.toolsText),
                education: form.education,
                projects: form.projects.map((item) => ({ ...item, technologies: splitCsv(item.technologiesText) })),
                certificates: form.certificates,
                supportingDocuments: form.supportingDocuments,
                cvPath: form.cvPath,
                cvFileName: form.cvFileName,
                profilePicture: form.profilePicture,
            };
            const { data } = await updateProfile(payload);
            const next = normalize(data);
            setProfile(next);
            setForm(next);
            updateUser({ name: data.name, phone: data.phone, profilePicture: data.profilePicture });
            setEditing(false);
            notifySuccess('Your intern profile was updated successfully.', 'Profile updated');
        } catch (error) {
            notifyError(error.response?.data?.message || 'Failed to update profile.', 'Profile update failed');
        } finally {
            setSaving(false);
        }
    };

    const handlePhoto = async (event) => {
        const file = event.target.files?.[0];
        if (!file) return;
        const toastId = notifyLoading('Uploading profile photo...', 'Please wait');
        try {
            if (!file.type.startsWith('image/')) {
                throw new Error('Please select an image file');
            }

            const profilePicture = await imageFileToCompressedDataUrl(file);
            const { data } = await uploadPhoto({ profilePicture });
            setProfile((current) => ({ ...current, profilePicture: data.profilePicture }));
            setForm((current) => ({ ...current, profilePicture: data.profilePicture }));
            updateUser({ profilePicture: data.profilePicture });
            dismissToast(toastId);
            notifySuccess('Profile photo updated.', 'Photo saved');
        } catch (error) {
            dismissToast(toastId);
            notifyError(error.response?.data?.message || error.message || 'Unable to upload profile photo right now.', 'Upload failed');
        } finally {
            event.target.value = '';
        }
    };

    const handleResume = async (event) => {
        const file = event.target.files?.[0];
        if (!file) return;
        const toastId = notifyLoading('Uploading resume...', 'Please wait');
        try {
            const cvPath = await fileToDataUrl(file);
            const { data } = await uploadCV({ cvPath, cvFileName: file.name });
            setProfile((current) => ({ ...current, cvPath: data.cvPath, cvFileName: data.cvFileName }));
            setForm((current) => ({ ...current, cvPath: data.cvPath, cvFileName: data.cvFileName }));
            dismissToast(toastId);
            notifySuccess('Resume uploaded successfully.', 'Resume saved');
        } catch {
            dismissToast(toastId);
            notifyError('Unable to upload resume right now.', 'Upload failed');
        }
    };

    const handleDocs = async (section, files) => {
        if (!files?.length) return;
        const docs = await Promise.all(Array.from(files).map(async (file) => ({ name: file.name, url: await fileToDataUrl(file) })));
        setForm((current) => ({ ...current, [section]: [...current[section], ...docs] }));
    };

    if (loading || !profile || !form) {
        return <div className="flex min-h-[60vh] items-center justify-center"><Loader2 className="h-10 w-10 animate-spin text-[#14B8A6]" /></div>;
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-teal-50/20 relative overflow-hidden">
            {/* Decorative background blobs */}
            <div className="pointer-events-none fixed inset-0 overflow-hidden">
                <div className="absolute -top-32 -left-32 h-96 w-96 rounded-full bg-teal-400/8 blur-3xl" />
                <div className="absolute top-1/3 -right-40 h-[500px] w-[500px] rounded-full bg-cyan-300/8 blur-3xl" />
                <div className="absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-teal-500/6 blur-3xl" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[600px] w-[600px] rounded-full bg-slate-200/20 blur-3xl" />
            </div>
        <div className="relative z-10 mx-auto max-w-6xl space-y-6 px-4 py-8">

            {/* Hero header */}
            <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                {/* Teal accent bar */}
                <div className="h-1 w-full bg-gradient-to-r from-teal-500 to-cyan-400" />
                <div className="p-6 sm:p-8">
                    <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                            {/* Avatar */}
                            <div className="relative shrink-0">
                                <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl border-2 border-slate-100 bg-slate-100 shadow-md">
                                    {profile.profilePicture ? <img src={resolveAssetUrl(profile.profilePicture)} alt="Profile" className="h-full w-full object-cover" /> : <span className="text-3xl font-black text-slate-300">{profile.name?.charAt(0)?.toUpperCase() || 'I'}</span>}
                                </div>
                                <label className="absolute -bottom-2 -right-2 flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl bg-teal-500 text-white shadow-md hover:bg-teal-600 transition"><Camera className="h-4 w-4" /><input type="file" accept="image/*" className="hidden" onChange={handlePhoto} /></label>
                            </div>
                            {/* Name + info */}
                            <div>
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 border border-teal-100 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-teal-700">
                                    {profile.role || 'Intern'}
                                </span>
                                <h1 className="mt-2 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">{profile.name}</h1>
                                <p className="mt-1 text-sm text-slate-500">{profile.headline || 'No headline added yet'}</p>
                                <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                                    <CardValue title="Email" value={profile.email} />
                                    <CardValue title="Phone" value={profile.phone} empty="Not added yet" />
                                    <CardValue title="Location" value={profile.location} />
                                    <CardValue title="University" value={profile.university} />
                                    <CardValue title="Degree" value={profile.degreeField} />
                                    <CardValue title="Year / Semester" value={profile.yearOrSemester || profile.academicYear} />
                                </div>
                            </div>
                        </div>
                        <button type="button" onClick={() => setEditing((current) => !current)} className="inline-flex items-center gap-2 rounded-xl bg-[#0F172A] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-500 hover:text-slate-900 self-start lg:self-center shrink-0">
                            <Pencil className="h-4 w-4" />{editing ? 'Close Editor' : 'Edit Profile'}
                        </button>
                    </div>
                </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)]">
                <div className="space-y-8">
                    {editing ? (
                        <form onSubmit={handleSave} className="space-y-8">
                            <Section title="Profile Details" subtitle="Save your latest intern details to MongoDB and show them immediately." icon={UserRound}>
                                <div className="grid gap-4 md:grid-cols-2">
                                    {['name','phone','location','university','degreeField','yearOrSemester','headline'].map((field) => (
                                        <label key={field} className="flex flex-col gap-2"><span className={label}>{field.replace(/([A-Z])/g, ' $1')}</span><input value={form[field] || ''} onChange={(e) => setField(field, e.target.value)} className={input} /></label>
                                    ))}
                                    <label className="flex flex-col gap-2 md:col-span-2"><span className={label}>Email</span><input value={form.email || ''} disabled className="rounded-2xl border border-slate-200 bg-slate-100 px-4 py-3 text-sm font-semibold text-slate-500" /></label>
                                </div>
                            </Section>

                            <Section title="About Me" subtitle="Bio, objective, and internship interests." icon={FileText}>
                                <div className="grid gap-4">{['bio','careerObjective','internshipInterests'].map((field) => (<label key={field} className="flex flex-col gap-2"><span className={label}>{field.replace(/([A-Z])/g, ' $1')}</span><textarea rows={4} value={form[field] || ''} onChange={(e) => setField(field, e.target.value)} className={input} /></label>))}</div>
                            </Section>

                            <Section title="Contact & Social Links" subtitle="Keep your public professional links current." icon={MapPin}>
                                <div className="grid gap-4 md:grid-cols-2">{['linkedin','github','portfolio'].map((field) => (<label key={field} className="flex flex-col gap-2"><span className={label}>{field}</span><input value={form.socialLinks?.[field] || ''} onChange={(e) => setSocial(field, e.target.value)} className={input} /></label>))}</div>
                            </Section>

                            <Section title="Skills" subtitle="Separate technical skills, soft skills, and tools." icon={Upload}>
                                <div className="grid gap-4">{[['technicalSkillsText','Technical Skills'],['softSkillsText','Soft Skills'],['toolsText','Tools / Technologies']].map(([field,title]) => (<label key={field} className="flex flex-col gap-2"><span className={label}>{title}</span><input value={form[field] || ''} onChange={(e) => setField(field, e.target.value)} placeholder="Separate values with commas" className={input} /></label>))}</div>
                            </Section>

                            <Section title="Education" subtitle="Add university and academic information." icon={GraduationCap}>
                                <div className="space-y-4">
                                    {form.education.map((item, index) => (
                                        <div key={index} className="rounded-[24px] border border-slate-200 bg-slate-50 p-4">
                                            <div className="mb-4 flex items-center justify-between"><p className="text-sm font-black text-slate-700">Education {index + 1}</p>{form.education.length > 1 && <button type="button" onClick={() => removeItem('education', index)} className="text-rose-500"><Trash2 className="h-4 w-4" /></button>}</div>
                                            <div className="grid gap-4 md:grid-cols-2">{[['universityName','University Name'],['degree','Degree'],['department','Department'],['startYear','Start Year'],['endYear','End Year / Present'],['gpa','GPA']].map(([field,title]) => (<label key={field} className="flex flex-col gap-2"><span className={label}>{title}</span><input value={item[field] || ''} onChange={(e) => setNested('education', index, field, e.target.value)} className={input} /></label>))}</div>
                                        </div>
                                    ))}
                                    <button type="button" onClick={() => addItem('education', blankEducation)} className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 px-4 py-3 text-sm font-black uppercase tracking-[0.12em] text-slate-700"><Plus className="h-4 w-4" />Add Education</button>
                                </div>
                            </Section>

                            <Section title="Projects / Experience" subtitle="Show projects, technologies, and any internship experience." icon={FileText}>
                                <div className="space-y-4">
                                    {form.projects.map((item, index) => (
                                        <div key={index} className="rounded-[24px] border border-slate-200 bg-slate-50 p-4">
                                            <div className="mb-4 flex items-center justify-between"><p className="text-sm font-black text-slate-700">Project {index + 1}</p>{form.projects.length > 1 && <button type="button" onClick={() => removeItem('projects', index)} className="text-rose-500"><Trash2 className="h-4 w-4" /></button>}</div>
                                            <div className="grid gap-4"><label className="flex flex-col gap-2"><span className={label}>Project Title</span><input value={item.title || ''} onChange={(e) => setNested('projects', index, 'title', e.target.value)} className={input} /></label><label className="flex flex-col gap-2"><span className={label}>Project Description</span><textarea rows={4} value={item.description || ''} onChange={(e) => setNested('projects', index, 'description', e.target.value)} className={input} /></label><label className="flex flex-col gap-2"><span className={label}>Technologies Used</span><input value={item.technologiesText || ''} onChange={(e) => setNested('projects', index, 'technologiesText', e.target.value)} className={input} /></label><label className="flex flex-col gap-2"><span className={label}>Internship Experience</span><textarea rows={3} value={item.experience || ''} onChange={(e) => setNested('projects', index, 'experience', e.target.value)} className={input} /></label></div>
                                        </div>
                                    ))}
                                    <button type="button" onClick={() => addItem('projects', blankProject)} className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 px-4 py-3 text-sm font-black uppercase tracking-[0.12em] text-slate-700"><Plus className="h-4 w-4" />Add Project</button>
                                </div>
                            </Section>

                            <Section title="Documents" subtitle="Upload your resume and supporting files." icon={Upload}>
                                <div className="space-y-5">
                                    <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-4"><div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-sm font-black text-slate-700">Resume / CV</p><p className="mt-2 text-sm font-medium text-slate-500">{form.cvFileName || 'No resume uploaded yet'}</p></div><label className="inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-[#14B8A6] px-4 py-3 text-sm font-black uppercase tracking-[0.12em] text-white"><Upload className="h-4 w-4" />Upload Resume<input type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={handleResume} /></label></div></div>
                                    <div className="grid gap-4 lg:grid-cols-2">{[['certificates','Certificates'],['supportingDocuments','Supporting Documents']].map(([section,title]) => (<div key={section} className="rounded-[24px] border border-slate-200 bg-slate-50 p-4"><div className="flex items-center justify-between"><p className="text-sm font-black text-slate-700">{title}</p><label className="inline-flex cursor-pointer items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-black uppercase tracking-[0.12em] text-slate-700"><Plus className="h-4 w-4" />Add<input type="file" multiple className="hidden" onChange={(e) => handleDocs(section, e.target.files)} /></label></div><div className="mt-4 space-y-2">{form[section].length > 0 ? form[section].map((doc, index) => (<div key={index} className="flex items-center justify-between rounded-2xl bg-white px-4 py-3"><p className="truncate text-sm font-semibold text-slate-700">{doc.name || `${title} ${index + 1}`}</p><button type="button" onClick={() => removeItem(section, index)} className="text-rose-500"><Trash2 className="h-4 w-4" /></button></div>)) : <p className="text-sm font-medium text-slate-500">No files added yet</p>}</div></div>))}</div>
                                </div>
                            </Section>

                            <div className="flex justify-end"><button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-2xl bg-[#14B8A6] px-6 py-4 text-sm font-black uppercase tracking-[0.16em] text-white transition hover:bg-[#0F172A] disabled:opacity-60">{saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}Save Profile</button></div>
                        </form>
                    ) : (
                        <>
                            <Section title="About Me" subtitle="Saved student information and internship direction." icon={FileText}><div className="grid gap-4"><CardValue title="Bio" value={profile.bio} empty="No bio added yet" /><CardValue title="Career Objective" value={profile.careerObjective} empty="No career objective added yet" /><CardValue title="Internship Interests" value={profile.internshipInterests} empty="No internship interests added yet" /></div></Section>
                            <Section title="Contact & Social Links" subtitle="Professional links and direct contact details." icon={MapPin}><div className="grid gap-4 md:grid-cols-2"><CardValue title="Phone Number" value={profile.phone} empty="No phone number added yet" /><CardValue title="Email" value={profile.email} /><CardValue title="LinkedIn" value={profile.socialLinks?.linkedin} empty="No LinkedIn URL added yet" /><CardValue title="GitHub" value={profile.socialLinks?.github} empty="No GitHub URL added yet" /><CardValue title="Portfolio" value={profile.socialLinks?.portfolio} empty="No portfolio URL added yet" /></div></Section>
                            <Section title="Skills" subtitle="Technical, soft, and tool-based skills." icon={Upload}><div className="space-y-4">{[['Technical Skills', profile.technicalSkills], ['Soft Skills', profile.softSkills], ['Tools / Technologies', profile.tools]].map(([title, items]) => (<div key={title}><p className={label}>{title}</p><div className="mt-3 flex flex-wrap gap-2">{items?.length ? items.map((item) => <span key={`${title}-${item}`} className="rounded-full bg-teal-50 px-3 py-2 text-xs font-black uppercase tracking-[0.12em] text-teal-700">{item}</span>) : <p className="text-sm font-medium text-slate-500">No skills added yet</p>}</div></div>))}</div></Section>
                            <Section title="Education" subtitle="Academic history saved on your profile." icon={GraduationCap}><div className="space-y-4">{profile.education?.length ? profile.education.map((item, index) => (<div key={index} className="rounded-[24px] border border-slate-200 bg-slate-50 p-4"><h3 className="text-lg font-black text-slate-900">{item.degree || 'No degree added yet'}</h3><p className="mt-2 text-sm font-semibold text-teal-700">{item.universityName || 'No university added yet'}</p><div className="mt-4 grid gap-3 md:grid-cols-2"><CardValue title="Department" value={item.department} /><CardValue title="Timeline" value={[item.startYear, item.endYear].filter(Boolean).join(' - ')} empty="No dates added yet" /><CardValue title="GPA" value={item.gpa} empty="No GPA added yet" /></div></div>)) : <p className="text-sm font-medium text-slate-500">No education details added yet</p>}</div></Section>
                            <Section title="Projects / Experience" subtitle="Saved projects, technologies, and experience notes." icon={FileText}><div className="space-y-4">{profile.projects?.length ? profile.projects.map((item, index) => (<div key={index} className="rounded-[24px] border border-slate-200 bg-slate-50 p-4"><h3 className="text-lg font-black text-slate-900">{item.title || 'No project title added yet'}</h3><p className="mt-3 text-sm leading-7 text-slate-600">{item.description || 'No project description added yet'}</p><div className="mt-4 flex flex-wrap gap-2">{item.technologies?.length ? item.technologies.map((tech) => <span key={`${item.title}-${tech}`} className="rounded-full bg-slate-900 px-3 py-2 text-xs font-black uppercase tracking-[0.12em] text-white">{tech}</span>) : <p className="text-sm font-medium text-slate-500">No technologies added yet</p>}</div><div className="mt-4"><CardValue title="Internship Experience" value={item.experience} empty="No internship experience added yet" /></div></div>)) : <p className="text-sm font-medium text-slate-500">No projects or experience added yet</p>}</div></Section>
                        </>
                    )}
                </div>

                <div className="space-y-8">
                    <Section title="Documents" subtitle="Resume, certificates, and supporting documents." icon={Upload}>
                        <div className="space-y-4">
                            <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-4"><p className={label}>Resume / CV</p><p className="mt-2 text-sm font-semibold text-slate-700">{profile.cvFileName || 'No resume uploaded yet'}</p>{profile.cvPath && <a href={resolveAssetUrl(profile.cvPath)} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-2 text-sm font-black uppercase tracking-[0.12em] text-teal-700 hover:underline"><FileText className="h-4 w-4" />View Resume</a>}</div>
                            {[['Certificates', profile.certificates], ['Other Supporting Documents', profile.supportingDocuments]].map(([title, items]) => (<div key={title} className="rounded-[24px] border border-slate-200 bg-slate-50 p-4"><p className={label}>{title}</p><div className="mt-3 space-y-2">{items?.length ? items.map((doc, index) => <a key={index} href={resolveAssetUrl(doc.url)} target="_blank" rel="noreferrer" className="block text-sm font-semibold text-slate-700 hover:text-teal-700">{doc.name || `${title} ${index + 1}`}</a>) : <p className="text-sm font-medium text-slate-500">{`No ${title.toLowerCase()} uploaded yet`}</p>}</div></div>))}
                        </div>
                    </Section>

                    {profile.role === 'intern' && (
                        <Section title="Application Messages" subtitle="Accepted confirmations and HR responses." icon={BellRing}>
                            <div className="space-y-4" data-testid="application-messages-panel">
                                {messages.length ? messages.map((item) => (
                                    <div key={item._id} className="rounded-[24px] border border-slate-200 bg-slate-50 p-4">
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <h3 className="text-lg font-black text-slate-900">{item.jobTitle || item.internshipTitle || item.internshipId?.title}</h3>
                                                <p className="mt-2 text-xs font-black uppercase tracking-[0.16em] text-teal-700">{item.companyName || item.internshipId?.companyName}</p>
                                            </div>
                                            <span className={`rounded-full px-3 py-2 text-[10px] font-black uppercase tracking-[0.14em] ${item.status === 'accepted' || item.status === 'hired' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>{item.status}</span>
                                        </div>
                                        <p className="mt-4 text-sm leading-7 text-slate-600">{item.hrResponseMessage}</p>
                                    </div>
                                )) : <p className="text-sm font-medium text-slate-500">No messages yet. Once companies respond to your applications, updates will appear here.</p>}
                            </div>
                        </Section>
                    )}
                </div>
            </div>
        </div>
        </div>
    );
}
