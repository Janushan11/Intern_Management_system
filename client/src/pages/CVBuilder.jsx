import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { generateCVPDF } from '../utils/cvPdfGenerator';
import { useEngagement } from '../components/common/GlobalEngagement';

const CVBuilder = () => {
    const { showToast } = useEngagement();

    // --- State Management ---
    const [formData, setFormData] = useState({
        personal: {
            fullName: '',
            jobTitle: '',
            phone: '',
            email: '',
            location: '',
            linkedin: '',
            website: '',
            summary: '',
            profilePhoto: null,
            includePhoto: false
        },
        education: [{ id: Date.now(), degree: '', school: '', startYear: '', endYear: '', description: '' }],
        experience: [{ id: Date.now(), title: '', company: '', startDate: '', endDate: '', description: '' }],
        skills: {
            technical: '',
            soft: '',
            languages: ''
        },
        projects: [{
            id: Date.now(),
            title: '',
            role: '',
            organization: '',
            startDate: '',
            endDate: '',
            currentlyWorking: false,
            summary: '',
            technologies: '',
            responsibilities: '',
            achievements: '',
            projectLink: '',
            githubLink: ''
        }],
        certifications: [{
            id: Date.now(),
            title: '',
            organization: '',
            issueDate: '',
            expiryDate: '',
            credentialId: '',
            url: '',
            description: ''
        }],
        achievements: [{
            id: Date.now(),
            title: '',
            organization: '',
            date: '',
            category: '',
            description: '',
            result: '',
            link: ''
        }],
        references: [{ id: Date.now(), name: '', position: '', company: '', contact: '' }],
    });

    const [activeSection, setActiveSection] = useState('personal');
    const [selectedTemplate, setSelectedTemplate] = useState('modern');
    const [themeColor, setThemeColor] = useState('#0d9488'); // Default Teal
    const [formErrors, setFormErrors] = useState({});

    const colors = [
        { name: 'Teal', hex: '#0d9488' },
        { name: 'Indigo', hex: '#4f46e5' },
        { name: 'Rose', hex: '#e11d48' },
        { name: 'Amber', hex: '#d97706' },
        { name: 'Slate', hex: '#334155' }
    ];

    // --- Validation Logic ---
    const validateField = (section, field, value) => {
        const errors = { ...formErrors };

        if (section === 'personal') {
            if (field === 'fullName') {
                if (!value || !value.trim()) errors.fullName = 'Name is required';
                else if (value.trim().length < 3 || !/^[a-zA-Z\s\-\']+$/.test(value)) errors.fullName = 'Please enter a valid full name';
                else delete errors.fullName;
            }
            if (field === 'email') {
                if (!value || !value.trim()) errors.email = 'Email is required';
                else if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(value)) errors.email = 'Please enter a valid email address';
                else delete errors.email;
            }
            if (field === 'phone') {
                const sriLankanPhoneRegex = /^(?:0|94|\+94)7[0-9]{8}$/;
                if (value && !sriLankanPhoneRegex.test(value)) errors.phone = 'Please enter a valid Sri Lankan mobile number';
                else delete errors.phone;
            }
        }

        setFormErrors(errors);
    };

    const validateSection = (sectionId) => {
        const errors = {};
        if (sectionId === 'personal') {
            const { fullName, email, phone } = formData.personal;

            // Name validation
            if (!fullName || !fullName.trim()) errors.fullName = 'Name is required';
            else if (fullName.trim().length < 3 || !/^[a-zA-Z\s\-\']+$/.test(fullName)) errors.fullName = 'Please enter a valid full name';

            // Email validation
            if (!email || !email.trim()) errors.email = 'Email is required';
            else if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email)) errors.email = 'Please enter a valid email address';

            // Phone validation
            const sriLankanPhoneRegex = /^(?:0|94|\+94)7[0-9]{8}$/;
            if (phone && !sriLankanPhoneRegex.test(phone)) {
                errors.phone = 'Please enter a valid Sri Lankan mobile number';
            }
        }
        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    // --- Helpers ---
    const updatePersonal = (field, value) => {
        setFormData(prev => ({
            ...prev,
            personal: { ...prev.personal, [field]: value }
        }));
        // Real-time error clearing if valid
        if (formErrors[field]) {
            validateField('personal', field, value);
        }
    };

    const updateArrayField = (section, id, field, value) => {
        setFormData(prev => ({
            ...prev,
            [section]: prev[section].map(item => item.id === id ? { ...item, [field]: value } : item)
        }));
    };

    const addArrayItem = (section, template) => {
        setFormData(prev => ({
            ...prev,
            [section]: [...prev[section], { id: Date.now(), ...template }]
        }));
        showToast(`New ${section} node initialized`, 'info');
    };

    const removeArrayItem = (section, id) => {
        setFormData(prev => ({
            ...prev,
            [section]: prev[section].filter(item => item.id !== id)
        }));
        showToast(`${section} node extracted`, 'error');
    };

    const handleExport = () => {
        if (!validateSection('personal')) {
            showToast('Primary identity incomplete', 'error');
            setActiveSection('personal');
            return;
        }
        showToast('Generating your CV...', 'info');
        setTimeout(() => {
            generateCVPDF(formData, themeColor);
            showToast('CV Downloaded Successfully', 'success');
        }, 1500);
    };

    // --- UI Sections ---
    const sections = [
        { id: 'personal', label: 'Primary Info', icon: 'person' },
        { id: 'experience', label: 'Experience', icon: 'work' },
        { id: 'education', label: 'Education', icon: 'school' },
        { id: 'skills', label: 'Expertise', icon: 'psychology' },
        { id: 'projects', label: 'Projects', icon: 'rocket_launch' },
        { id: 'certifications', label: 'Certificates', icon: 'workspace_premium' },
        { id: 'achievements', label: 'Awards', icon: 'emoji_events' },
        { id: 'references', label: 'References', icon: 'groups' },
    ];

    return (
        <div className="w-full flex flex-col h-[calc(100vh-120px)] animate-in fade-in duration-700">
            {/* LARGE COMMAND HEADER */}
            <div className="mb-8 flex justify-between items-end">
                <div>
                    <h1 className="text-dashboard-title leading-none mb-1.5 ml-1">CV Builder</h1>
                    <p className="text-base font-medium text-[#475569] mt-2 ml-1">Create a professional resume for your next internship application</p>
                </div>
                <div className="flex gap-4">
                    <button
                        onClick={() => {
                            setFormData({
                                ...formData,
                                personal: {
                                    includePhoto: false,
                                    profilePhoto: null,
                                    fullName: 'ELARA VANCE',
                                    jobTitle: 'SYSTEM ARCHITECT',
                                    phone: '0771234567',
                                    email: 'elara.v@nexus.io',
                                    location: 'NEO TOKYO, JP',
                                    linkedin: 'linkedin.com/in/elaravance',
                                    website: 'elaravance.io',
                                    summary: 'HIGH-PERFORMANCE SYSTEM ARCHITECT WITH 8+ YEARS IN NEURAL NETWORK OPTIMIZATION AND DISTRIBUTED LEDGER GOVERNANCE.'
                                },
                                projects: [{
                                    id: Date.now(),
                                    title: 'Hotel Booking Management System',
                                    role: 'Frontend Developer',
                                    organization: 'NSBM / Personal Project',
                                    startDate: 'March 2024',
                                    endDate: 'August 2024',
                                    currentlyWorking: false,
                                    summary: 'Built a responsive booking platform for room reservations and customer feedback management.',
                                    technologies: 'React, Node.js, MongoDB',
                                    responsibilities: 'Designed UI, developed booking flow, integrated APIs',
                                    achievements: 'Improved booking efficiency and created user-friendly dashboard',
                                    projectLink: 'https://hotel-booking-demo.io',
                                    githubLink: 'https://github.com/vance/hotel-sys'
                                }],
                                certifications: [{
                                    id: Date.now() + 1,
                                    title: 'Playwright Test Automation',
                                    organization: 'Udemy',
                                    issueDate: 'March 2025',
                                    expiryDate: '',
                                    credentialId: 'PLW-2025-1234',
                                    url: 'https://udemy.com/cert/123',
                                    description: 'Completed training on end-to-end testing with Playwright.'
                                }],
                                achievements: [{
                                    id: Date.now() + 2,
                                    title: 'Best Final Year Project',
                                    organization: 'SLIIT',
                                    date: 'August 2025',
                                    category: 'Academic',
                                    description: 'Recognized for developing an innovative internship management platform.',
                                    result: 'Selected as top project among 50+ student submissions.',
                                    link: 'https://sliit.lk/awards/2025'
                                }],
                                references: [{
                                    id: Date.now() + 3,
                                    name: 'DR. SARAH CONNOR',
                                    position: 'Senior Researcher',
                                    company: 'Cyberdyne Systems',
                                    contact: 'sarah.c@cyberdyne.io'
                                }]
                            });
                            showToast('Protocol sequence loaded', 'success');
                        }}
                        className="px-6 py-3 border-2 border-slate-100 rounded-2xl text-[0.8125rem] font-black uppercase tracking-widest text-slate-400 hover:border-teal-500 hover:text-teal-600 transition-all shadow-sm"
                    >
                        Load Test Seq
                    </button>
                    <button
                        onClick={handleExport}
                        className="px-8 py-3 bg-slate-900 text-white rounded-2xl text-[0.875rem] font-black uppercase tracking-[0.2em] shadow-2xl shadow-slate-200 active:scale-95 transition-all flex items-center gap-3"
                    >
                        <span className="material-symbols-outlined text-[18px]">publish</span>
                        Download CV
                    </button>
                </div>
            </div>

            <div className="flex-1 flex gap-8 overflow-hidden">
                {/* LEFT: FORM PANEL */}
                <div className="w-1/2 flex flex-col bg-white rounded-[48px] border border-slate-100 shadow-2xl shadow-slate-200/50 overflow-hidden">
                    {/* Section Navigation */}
                    <div className="flex bg-[#F8FAFC] border-b border-slate-50 overflow-x-auto no-scrollbar p-2 gap-2">
                        {sections.map(s => (
                            <button
                                key={s.id}
                                onClick={() => setActiveSection(s.id)}
                                className={`flex items-center gap-3 px-6 py-4 transition-all rounded-[24px] group flex-shrink-0 ${activeSection === s.id ? 'bg-white text-teal-600 shadow-lg border border-teal-100' : 'text-slate-400 hover:text-slate-600 hover:bg-white'}`}
                            >
                                <span className={`material-symbols-outlined text-[20px] ${activeSection === s.id ? 'filled-icon' : ''}`}>{s.icon}</span>
                                <span className="text-[0.8125rem] font-black uppercase tracking-widest">{s.label}</span>
                            </button>
                        ))}
                    </div>

                    {/* Form Content */}
                    <div className="flex-1 overflow-y-auto p-12 custom-scrollbar">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={activeSection}
                                initial={{ opacity: 0, scale: 0.98 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.98 }}
                                transition={{ duration: 0.2 }}
                                className="space-y-10"
                            >
                                {activeSection === 'personal' && (
                                    <div className="grid grid-cols-2 gap-8">
                                        <div className="col-span-2 space-y-3">
                                            <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Full Identity</label>
                                            <input
                                                value={formData.personal.fullName}
                                                onChange={(e) => updatePersonal('fullName', e.target.value)}
                                                onBlur={(e) => validateField('personal', 'fullName', e.target.value)}
                                                className={`w-full bg-slate-50 border-2 rounded-3xl p-5 text-[1rem] font-bold text-slate-700 outline-none transition-all ${formErrors.fullName ? 'border-rose-100 ring-8 ring-rose-50' : 'border-transparent focus:border-teal-500/20'}`}
                                                placeholder="ELARA VANCE"
                                            />
                                            {formErrors.fullName && <p className="text-[0.8125rem] font-black text-rose-500 uppercase tracking-widest mt-2 ml-2">{formErrors.fullName}</p>}
                                        </div>
                                        <div className="space-y-3">
                                            <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Mission Title</label>
                                            <input
                                                value={formData.personal.jobTitle}
                                                onChange={(e) => updatePersonal('jobTitle', e.target.value)}
                                                className="w-full bg-slate-50 border-2 border-transparent rounded-3xl p-5 text-[1rem] font-bold text-slate-700 outline-none focus:border-teal-500/20 transition-all font-mono"
                                                placeholder="SYSTEM ARCHITECT"
                                            />
                                        </div>
                                        <div className="space-y-3">
                                            <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Geographic Node</label>
                                            <input
                                                value={formData.personal.location}
                                                onChange={(e) => updatePersonal('location', e.target.value)}
                                                className="w-full bg-slate-50 border-2 border-transparent rounded-3xl p-5 text-[1rem] font-bold text-slate-700 outline-none focus:border-teal-500/20 transition-all"
                                                placeholder="NEO TOKYO, JP"
                                            />
                                        </div>
                                        <div className="space-y-3">
                                            <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Transmission Node (Email)</label>
                                            <input
                                                value={formData.personal.email}
                                                onChange={(e) => updatePersonal('email', e.target.value)}
                                                onBlur={(e) => validateField('personal', 'email', e.target.value)}
                                                className={`w-full bg-slate-50 border-2 rounded-3xl p-5 text-[1rem] font-bold text-slate-700 outline-none transition-all ${formErrors.email ? 'border-rose-100 ring-8 ring-rose-50' : 'border-transparent focus:border-teal-500/20'}`}
                                                placeholder="elara.v@nexus.io"
                                            />
                                            {formErrors.email && <p className="text-[0.8125rem] font-black text-rose-500 uppercase tracking-widest mt-2 ml-2">{formErrors.email}</p>}
                                        </div>
                                        <div className="space-y-3">
                                            <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Direct Link (Phone)</label>
                                            <input
                                                value={formData.personal.phone}
                                                onChange={(e) => updatePersonal('phone', e.target.value)}
                                                onBlur={(e) => validateField('personal', 'phone', e.target.value)}
                                                className={`w-full bg-slate-50 border-2 rounded-3xl p-5 text-[1rem] font-bold text-slate-700 outline-none transition-all ${formErrors.phone ? 'border-rose-100 ring-8 ring-rose-50' : 'border-transparent focus:border-teal-500/20'}`}
                                                placeholder="0771234567"
                                            />
                                            {formErrors.phone && <p className="text-[0.8125rem] font-black text-rose-500 uppercase tracking-widest mt-2 ml-2">{formErrors.phone}</p>}
                                        </div>
                                        <div className="col-span-2 space-y-3">
                                            <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Operational Summary</label>
                                            <textarea
                                                value={formData.personal.summary}
                                                onChange={(e) => updatePersonal('summary', e.target.value)}
                                                rows="5"
                                                className="w-full bg-slate-50 border-2 border-transparent rounded-[32px] p-6 text-[1rem] font-bold text-slate-700 outline-none focus:border-teal-500/20 transition-all resize-none shadow-inner"
                                                placeholder="DESCRIBE YOUR CORE ARCHITECTURE AND MISSION EXPERTISE..."
                                            />
                                        </div>
                                        <div className="p-8 bg-white/50 rounded-[40px] border border-slate-100 shadow-sm space-y-8 col-span-2">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <h3 className="text-[1.125rem] font-black text-slate-900 uppercase tracking-tight">Profile Representation</h3>
                                                    <p className="text-[0.875rem] font-medium text-slate-400 mt-1">Enhance your identity with a professional photo</p>
                                                </div>
                                                <label className="flex items-center gap-3 cursor-pointer group">
                                                    <div className="relative">
                                                        <input
                                                            type="checkbox"
                                                            checked={formData.personal.includePhoto}
                                                            onChange={(e) => updatePersonal('includePhoto', e.target.checked)}
                                                            className="sr-only"
                                                        />
                                                        <div className={`w-12 h-6 rounded-full transition-all duration-300 ${formData.personal.includePhoto ? 'bg-teal-500' : 'bg-slate-200'}`}></div>
                                                        <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-all duration-300 transform ${formData.personal.includePhoto ? 'translate-x-6' : ''}`}></div>
                                                    </div>
                                                    <span className="text-[0.875rem] font-black text-slate-600 uppercase tracking-widest">Include Photo</span>
                                                </label>
                                            </div>

                                            {formData.personal.includePhoto && (
                                                <div className="animate-in fade-in slide-in-from-top-4">
                                                    <label className="group relative flex flex-col items-center justify-center w-full h-48 border-4 border-dashed border-slate-50 rounded-[40px] hover:border-teal-100 hover:bg-teal-50/20 transition-all cursor-pointer overflow-hidden">
                                                        {formData.personal.profilePhoto ? (
                                                            <>
                                                                <img src={formData.personal.profilePhoto} alt="Profile" className="w-full h-full object-cover" />
                                                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-center p-4">
                                                                    <span className="text-white font-black uppercase tracking-widest text-sm flex items-center gap-2">
                                                                        <span className="material-symbols-outlined">refresh</span> Replace Photo
                                                                    </span>
                                                                </div>
                                                            </>
                                                        ) : (
                                                            <div className="flex flex-col items-center gap-3 text-slate-300 group-hover:text-teal-500 transition-colors">
                                                                <span className="material-symbols-outlined text-5xl">add_a_photo</span>
                                                                <span className="text-sm font-black uppercase tracking-[0.2em]">Upload High-Res Portrait</span>
                                                            </div>
                                                        )}
                                                        <input
                                                            type="file"
                                                            accept="image/*"
                                                            className="hidden"
                                                            onChange={(e) => {
                                                                const file = e.target.files[0];
                                                                if (file) {
                                                                    const reader = new FileReader();
                                                                    reader.onloadend = () => updatePersonal('profilePhoto', reader.result);
                                                                    reader.readAsDataURL(file);
                                                                }
                                                            }}
                                                        />
                                                    </label>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {activeSection === 'experience' && (
                                    <div className="space-y-8">
                                        {formData.experience.map((exp, i) => (
                                            <div key={exp.id} className="p-8 bg-slate-50/50 rounded-[40px] border border-slate-100 relative group/card hover:bg-white hover:border-teal-100 hover:shadow-xl hover:shadow-teal-500/5 transition-all duration-500">
                                                <button
                                                    onClick={() => removeArrayItem('experience', exp.id)}
                                                    className="absolute top-6 right-6 w-10 h-10 bg-white text-rose-400 rounded-2xl shadow-lg border border-rose-50 opacity-0 group-hover/card:opacity-100 transition-all hover:bg-rose-500 hover:text-white flex items-center justify-center transform hover:scale-110 active:scale-90"
                                                >
                                                    <span className="material-symbols-outlined text-[20px]">delete_sweep</span>
                                                </button>
                                                <div className="grid grid-cols-2 gap-6">
                                                    <div className="col-span-2 space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1 text-teal-600/60">Professional Title</label>
                                                        <input
                                                            value={exp.title}
                                                            onChange={(e) => updateArrayField('experience', exp.id, 'title', e.target.value)}
                                                            className="w-full bg-white border-2 border-transparent rounded-2xl p-4 text-[1rem] font-black text-slate-900 shadow-sm focus:border-teal-500/20 outline-none transition-all uppercase"
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1">Organization</label>
                                                        <input
                                                            value={exp.company}
                                                            onChange={(e) => updateArrayField('experience', exp.id, 'company', e.target.value)}
                                                            className="w-full bg-white border-2 border-transparent rounded-2xl p-4 text-[1rem] font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all uppercase"
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1">Temporal Range</label>
                                                        <input
                                                            value={exp.startDate}
                                                            onChange={(e) => updateArrayField('experience', exp.id, 'startDate', e.target.value)}
                                                            className="w-full bg-white border-2 border-transparent rounded-2xl p-4 text-[1rem] font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all"
                                                            placeholder="JAN 2022 - PRESENT"
                                                        />
                                                    </div>
                                                    <div className="col-span-2 space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1">Key Responsibilities / Impacts</label>
                                                        <textarea
                                                            value={exp.description}
                                                            onChange={(e) => updateArrayField('experience', exp.id, 'description', e.target.value)}
                                                            rows="4"
                                                            className="w-full bg-white border-2 border-transparent rounded-2xl p-5 text-[1rem] font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all resize-none uppercase leading-relaxed"
                                                            placeholder="• OPTIMIZED LEGACY SYSTEMS RESULTING IN 40% THROUGHPUT GAIN..."
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                        <button
                                            onClick={() => addArrayItem('experience', { title: '', company: '', startDate: '', endDate: '', description: '' })}
                                            className="w-full py-6 border-4 border-dashed border-slate-50 rounded-[40px] text-slate-300 hover:text-[#14B8A6] hover:border-teal-100 hover:bg-teal-50/20 transition-all font-bold text-[1rem] uppercase tracking-widest flex items-center justify-center gap-4 group"
                                        >
                                            <span className="material-symbols-outlined text-[24px] group-hover:rotate-180 transition-transform duration-500">add_circle</span>
                                            Add New Experience
                                        </button>
                                    </div>
                                )}

                                {activeSection === 'skills' && (
                                    <div className="space-y-10">
                                        <div className="p-10 bg-slate-900 rounded-[48px] shadow-2xl relative overflow-hidden group">
                                            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 blur-[80px] rounded-full -mr-32 -mt-32"></div>
                                            <div className="relative z-10 space-y-8">
                                                <div className="space-y-3">
                                                    <label className="text-[1rem] font-black text-slate-500 uppercase tracking-[0.3em] ml-2">Hard-Tech Stack</label>
                                                    <textarea
                                                        value={formData.skills.technical}
                                                        onChange={(e) => setFormData(prev => ({ ...prev, skills: { ...prev.skills, technical: e.target.value } }))}
                                                        rows="4"
                                                        className="w-full bg-white/5 border-2 border-white/10 rounded-3xl p-6 text-[1rem] font-bold text-white outline-none focus:border-teal-500/40 focus:bg-white/10 transition-all resize-none placeholder:text-slate-700 uppercase"
                                                        placeholder="REACT.JS, NODE.JS, PYTHON, AWS, NEURAL SYNAPSE OPTIMIZATION..."
                                                    />
                                                </div>
                                                <div className="space-y-3">
                                                    <label className="text-[1rem] font-black text-slate-500 uppercase tracking-[0.3em] ml-2">Soft-Node Governance</label>
                                                    <textarea
                                                        value={formData.skills.soft}
                                                        onChange={(e) => setFormData(prev => ({ ...prev, skills: { ...prev.skills, soft: e.target.value } }))}
                                                        rows="4"
                                                        className="w-full bg-white/5 border-2 border-white/10 rounded-3xl p-6 text-[1rem] font-bold text-white outline-none focus:border-teal-500/40 focus:bg-white/10 transition-all resize-none placeholder:text-slate-700 uppercase"
                                                        placeholder="STRATEGIC LEADERSHIP, CONFLICT RESOLUTION, SYSTEM ARCHITECTURE..."
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-4 p-8 bg-teal-50/50 rounded-[32px] border border-teal-100 text-teal-700">
                                            <span className="material-symbols-outlined text-teal-600 text-[28px]">tips_and_updates</span>
                                            <div>
                                                <p className="text-[0.875rem] font-black uppercase tracking-widest mb-1 leading-none">CV Optimization Tip</p>
                                                <p className="text-[0.8125rem] font-bold opacity-80 uppercase leading-tight">Use comma-separated core keywords. The system synthesizer will automatically format them for maximum ATS signal strength.</p>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {activeSection === 'projects' && (
                                    <div className="space-y-8">
                                        {formData.projects.map((proj, i) => (
                                            <div key={proj.id} className="p-8 bg-slate-50/50 rounded-[40px] border border-slate-100 relative group/card hover:bg-white hover:border-teal-100 transition-all">
                                                <button
                                                    onClick={() => removeArrayItem('projects', proj.id)}
                                                    className="absolute top-6 right-6 w-10 h-10 bg-white text-rose-400 rounded-2xl shadow-lg border border-rose-50 opacity-0 group-hover/card:opacity-100 transition-all hover:bg-rose-500 hover:text-white flex items-center justify-center"
                                                >
                                                    <span className="material-symbols-outlined text-[20px]">delete_sweep</span>
                                                </button>
                                                <div className="grid grid-cols-2 gap-6">
                                                    <div className="col-span-2 space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1">Project Title</label>
                                                        <input
                                                            value={proj.title}
                                                            onChange={(e) => updateArrayField('projects', proj.id, 'title', e.target.value)}
                                                            className="w-full bg-white border-2 border-transparent rounded-2xl p-4 text-[1rem] font-black text-slate-900 shadow-sm focus:border-teal-500/20 outline-none transition-all uppercase"
                                                            placeholder="HOTEL BOOKING MANAGEMENT SYSTEM"
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1">Role / Position</label>
                                                        <input
                                                            value={proj.role}
                                                            onChange={(e) => updateArrayField('projects', proj.id, 'role', e.target.value)}
                                                            className="w-full bg-white border-2 border-transparent rounded-2xl p-4 text-[1rem] font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all uppercase"
                                                            placeholder="FRONTEND DEVELOPER"
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1">Organization / Context</label>
                                                        <input
                                                            value={proj.organization}
                                                            onChange={(e) => updateArrayField('projects', proj.id, 'organization', e.target.value)}
                                                            className="w-full bg-white border-2 border-transparent rounded-2xl p-4 text-[1rem] font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all uppercase"
                                                            placeholder="NSBM / PERSONAL PROJECT"
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1 text-teal-600/60">Start Interval</label>
                                                        <input
                                                            value={proj.startDate}
                                                            onChange={(e) => updateArrayField('projects', proj.id, 'startDate', e.target.value)}
                                                            className="w-full bg-white border-2 border-transparent rounded-2xl p-4 text-[1rem] font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all"
                                                            placeholder="MARCH 2024"
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1 text-teal-600/60">End Interval</label>
                                                        <input
                                                            value={proj.endDate}
                                                            onChange={(e) => updateArrayField('projects', proj.id, 'endDate', e.target.value)}
                                                            disabled={proj.currentlyWorking}
                                                            className={`w-full bg-white border-2 border-transparent rounded-2xl p-4 text-[1rem] font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all ${proj.currentlyWorking ? 'opacity-40 grayscale' : ''}`}
                                                            placeholder="AUGUST 2024"
                                                        />
                                                    </div>
                                                    <div className="col-span-2">
                                                        <label className="flex items-center gap-3 cursor-pointer group w-fit">
                                                            <div className="relative">
                                                                <input
                                                                    type="checkbox"
                                                                    checked={proj.currentlyWorking}
                                                                    onChange={(e) => updateArrayField('projects', proj.id, 'currentlyWorking', e.target.checked)}
                                                                    className="sr-only"
                                                                />
                                                                <div className={`w-12 h-6 rounded-full transition-all duration-300 ${proj.currentlyWorking ? 'bg-teal-500' : 'bg-slate-200'}`}></div>
                                                                <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-all duration-300 transform ${proj.currentlyWorking ? 'translate-x-6' : ''}`}></div>
                                                            </div>
                                                            <span className="text-[0.8125rem] font-black text-slate-400 uppercase tracking-widest group-hover:text-slate-600 transition-colors">Currently Working</span>
                                                        </label>
                                                    </div>
                                                    <div className="col-span-2 space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1">Project Synopsis</label>
                                                        <textarea
                                                            value={proj.summary}
                                                            onChange={(e) => updateArrayField('projects', proj.id, 'summary', e.target.value)}
                                                            rows="3"
                                                            className="w-full bg-white border-2 border-transparent rounded-2xl p-5 text-[1rem] font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all resize-none uppercase"
                                                            placeholder="BUILT A RESPONSIVE BOOKING PLATFORM FOR ROOM RESERVATIONS..."
                                                        />
                                                    </div>
                                                    <div className="col-span-2 space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1 text-teal-600/60">Tech Stack (Tags)</label>
                                                        <input
                                                            value={proj.technologies}
                                                            onChange={(e) => updateArrayField('projects', proj.id, 'technologies', e.target.value)}
                                                            className="w-full bg-white border-2 border-transparent rounded-2xl p-4 text-[1rem] font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all uppercase"
                                                            placeholder="REACT, NODE.JS, MONGODB"
                                                        />
                                                    </div>
                                                    <div className="col-span-2 space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1">Key Responsibilities</label>
                                                        <textarea
                                                            value={proj.responsibilities}
                                                            onChange={(e) => updateArrayField('projects', proj.id, 'responsibilities', e.target.value)}
                                                            rows="2"
                                                            className="w-full bg-white border-2 border-transparent rounded-2xl p-5 text-[1rem] font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all resize-none uppercase"
                                                            placeholder="DESIGNED UI, DEVELOPED BOOKING FLOW, INTEGRATED APIS..."
                                                        />
                                                    </div>
                                                    <div className="col-span-2 space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1">Achievements / Results</label>
                                                        <textarea
                                                            value={proj.achievements}
                                                            onChange={(e) => updateArrayField('projects', proj.id, 'achievements', e.target.value)}
                                                            rows="2"
                                                            className="w-full bg-white border-2 border-transparent rounded-2xl p-5 text-[1rem] font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all resize-none uppercase"
                                                            placeholder="IMPROVED BOOKING EFFICIENCY AND CREATED USER-FRIENDLY DASHBOARD..."
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1">Deployment URL</label>
                                                        <input
                                                            type="url"
                                                            value={proj.projectLink}
                                                            onChange={(e) => updateArrayField('projects', proj.id, 'projectLink', e.target.value)}
                                                            className="w-full bg-white border-2 border-transparent rounded-2xl p-4 text-[1rem] font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all"
                                                            placeholder="https://myproject.com"
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1">Source Repository</label>
                                                        <input
                                                            type="url"
                                                            value={proj.githubLink}
                                                            onChange={(e) => updateArrayField('projects', proj.id, 'githubLink', e.target.value)}
                                                            className="w-full bg-white border-2 border-transparent rounded-2xl p-4 text-[1rem] font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all"
                                                            placeholder="https://github.com/user/repo"
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                        <button
                                            onClick={() => addArrayItem('projects', { title: '', role: '', organization: '', startDate: '', endDate: '', currentlyWorking: false, summary: '', technologies: '', responsibilities: '', achievements: '', projectLink: '', githubLink: '' })}
                                            className="w-full py-6 border-4 border-dashed border-slate-50 rounded-[40px] text-slate-300 hover:text-[#14B8A6] hover:border-teal-100 hover:bg-teal-50/20 transition-all font-bold text-[1rem] uppercase tracking-widest flex items-center justify-center gap-4 group"
                                        >
                                            <span className="material-symbols-outlined text-[24px] group-hover:rotate-180 transition-transform duration-500">rocket_launch</span>
                                            Initialize Project Node
                                        </button>
                                    </div>
                                )}

                                {activeSection === 'certifications' && (
                                    <div className="space-y-8">
                                        {formData.certifications.map((cert, i) => (
                                            <div key={cert.id} className="p-8 bg-slate-50/50 rounded-[40px] border border-slate-100 relative group/card hover:bg-white hover:border-teal-100 transition-all">
                                                <button
                                                    onClick={() => removeArrayItem('certifications', cert.id)}
                                                    className="absolute top-6 right-6 w-10 h-10 bg-white text-rose-400 rounded-2xl shadow-lg border border-rose-50 opacity-0 group-hover/card:opacity-100 transition-all hover:bg-rose-500 hover:text-white flex items-center justify-center focus:outline-none"
                                                >
                                                    <span className="material-symbols-outlined text-[20px]">close</span>
                                                </button>
                                                <div className="grid grid-cols-2 gap-6">
                                                    <div className="col-span-2 space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1 text-teal-600/60">Certificate Identifier</label>
                                                        <input
                                                            value={cert.title}
                                                            onChange={(e) => updateArrayField('certifications', cert.id, 'title', e.target.value)}
                                                            className="w-full bg-white border-2 border-transparent rounded-2xl p-4 text-[1rem] font-black text-slate-900 shadow-sm focus:border-teal-500/20 outline-none transition-all uppercase"
                                                            placeholder="PLAYWRIGHT TEST AUTOMATION"
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1">Issuing Authority</label>
                                                        <input
                                                            value={cert.organization}
                                                            onChange={(e) => updateArrayField('certifications', cert.id, 'organization', e.target.value)}
                                                            className="w-full bg-white border-2 border-transparent rounded-2xl p-4 text-[1rem] font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all uppercase"
                                                            placeholder="UDEMY"
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1">Credential ID</label>
                                                        <input
                                                            value={cert.credentialId}
                                                            onChange={(e) => updateArrayField('certifications', cert.id, 'credentialId', e.target.value)}
                                                            className="w-full bg-white border-2 border-transparent rounded-2xl p-4 text-[1rem] font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all"
                                                            placeholder="PLW-2025-1234"
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1">Issue Temporal</label>
                                                        <input
                                                            value={cert.issueDate}
                                                            onChange={(e) => updateArrayField('certifications', cert.id, 'issueDate', e.target.value)}
                                                            className="w-full bg-white border-2 border-transparent rounded-2xl p-4 text-[1rem] font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all"
                                                            placeholder="MARCH 2025"
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1">Expiry Temporal</label>
                                                        <input
                                                            value={cert.expiryDate}
                                                            onChange={(e) => updateArrayField('certifications', cert.id, 'expiryDate', e.target.value)}
                                                            className="w-full bg-white border-2 border-transparent rounded-2xl p-4 text-[1rem] font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all"
                                                            placeholder="OPTIONAL"
                                                        />
                                                    </div>
                                                    <div className="col-span-2 space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1">Verification URL</label>
                                                        <input
                                                            type="url"
                                                            value={cert.url}
                                                            onChange={(e) => updateArrayField('certifications', cert.id, 'url', e.target.value)}
                                                            className="w-full bg-white border-2 border-transparent rounded-2xl p-4 text-[1rem] font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all"
                                                            placeholder="https://..."
                                                        />
                                                    </div>
                                                    <div className="col-span-2 space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1">Description / Curriculum</label>
                                                        <textarea
                                                            value={cert.description}
                                                            onChange={(e) => updateArrayField('certifications', cert.id, 'description', e.target.value)}
                                                            rows="3"
                                                            className="w-full bg-white border-2 border-transparent rounded-2xl p-5 text-[1rem] font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all resize-none uppercase"
                                                            placeholder="COMPLETED TRAINING ON END-TO-END TESTING WITH PLAYWRIGHT..."
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                        <button
                                            onClick={() => addArrayItem('certifications', { title: '', organization: '', issueDate: '', expiryDate: '', credentialId: '', url: '', description: '' })}
                                            className="w-full py-6 border-4 border-dashed border-slate-50 rounded-[40px] text-slate-300 hover:text-[#14B8A6] hover:border-teal-100 hover:bg-teal-50/20 transition-all font-bold text-[1rem] uppercase tracking-widest flex items-center justify-center gap-4 group"
                                        >
                                            <span className="material-symbols-outlined text-[24px] group-hover:rotate-180 transition-transform duration-500">workspace_premium</span>
                                            Register New Certificate
                                        </button>
                                    </div>
                                )}

                                {activeSection === 'achievements' && (
                                    <div className="space-y-8">
                                        {formData.achievements.map((award, i) => (
                                            <div key={award.id} className="p-8 bg-slate-50/50 rounded-[40px] border border-slate-100 relative group/card hover:bg-white hover:border-teal-100 transition-all">
                                                <button
                                                    onClick={() => removeArrayItem('achievements', award.id)}
                                                    className="absolute top-6 right-6 w-10 h-10 bg-white text-rose-400 rounded-2xl shadow-lg border border-rose-50 opacity-0 group-hover/card:opacity-100 transition-all hover:bg-rose-500 hover:text-white flex items-center justify-center focus:outline-none"
                                                >
                                                    <span className="material-symbols-outlined text-[20px]">delete_sweep</span>
                                                </button>
                                                <div className="grid grid-cols-2 gap-6">
                                                    <div className="col-span-2 space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1 text-teal-600/60">Award Title</label>
                                                        <input
                                                            value={award.title}
                                                            onChange={(e) => updateArrayField('achievements', award.id, 'title', e.target.value)}
                                                            className="w-full bg-white border-2 border-transparent rounded-2xl p-4 text-[1rem] font-black text-slate-900 shadow-sm focus:border-teal-500/20 outline-none transition-all uppercase"
                                                            placeholder="BEST FINAL YEAR PROJECT"
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1">Awarding Organization</label>
                                                        <input
                                                            value={award.organization}
                                                            onChange={(e) => updateArrayField('achievements', award.id, 'organization', e.target.value)}
                                                            className="w-full bg-white border-2 border-transparent rounded-2xl p-4 text-[1rem] font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all uppercase"
                                                            placeholder="SLIIT"
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1">Date Received</label>
                                                        <input
                                                            value={award.date}
                                                            onChange={(e) => updateArrayField('achievements', award.id, 'date', e.target.value)}
                                                            className="w-full bg-white border-2 border-transparent rounded-2xl p-4 text-[1rem] font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all"
                                                            placeholder="AUGUST 2025"
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1">Category</label>
                                                        <select
                                                            value={award.category}
                                                            onChange={(e) => updateArrayField('achievements', award.id, 'category', e.target.value)}
                                                            className="w-full bg-white border-2 border-transparent rounded-2xl p-4 text-[1rem] font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all appearance-none uppercase"
                                                        >
                                                            <option value="">SELECT CATEGORY</option>
                                                            <option value="Academic">ACADEMIC</option>
                                                            <option value="Professional">PROFESSIONAL</option>
                                                            <option value="Social">SOCIAL</option>
                                                            <option value="Other">OTHER</option>
                                                        </select>
                                                    </div>
                                                    <div className="space-y-2 text-right">
                                                        {/* Optional but fits next to category */}
                                                        <div className="h-full flex items-end justify-end pb-4 pr-4">
                                                            <span className="material-symbols-outlined text-slate-200 text-4xl">emoji_events</span>
                                                        </div>
                                                    </div>
                                                    <div className="col-span-2 space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1">Description</label>
                                                        <textarea
                                                            value={award.description}
                                                            onChange={(e) => updateArrayField('achievements', award.id, 'description', e.target.value)}
                                                            rows="2"
                                                            className="w-full bg-white border-2 border-transparent rounded-2xl p-5 text-[1rem] font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all resize-none uppercase"
                                                            placeholder="RECOGNIZED FOR DEVELOPING AN INNOVATIVE INTERNSHIP MANAGEMENT PLATFORM..."
                                                        />
                                                    </div>
                                                    <div className="col-span-2 space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1">Achievement / Result</label>
                                                        <textarea
                                                            value={award.result}
                                                            onChange={(e) => updateArrayField('achievements', award.id, 'result', e.target.value)}
                                                            rows="2"
                                                            className="w-full bg-white border-2 border-transparent rounded-2xl p-5 text-[1rem] font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all resize-none uppercase font-black"
                                                            placeholder="SELECTED AS TOP PROJECT AMONG 50+ STUDENT SUBMISSIONS..."
                                                        />
                                                    </div>
                                                    <div className="col-span-2 space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1">Reference Link</label>
                                                        <input
                                                            type="url"
                                                            value={award.link}
                                                            onChange={(e) => updateArrayField('achievements', award.id, 'link', e.target.value)}
                                                            className="w-full bg-white border-2 border-transparent rounded-2xl p-4 text-[1rem] font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all"
                                                            placeholder="https://..."
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                        <button
                                            onClick={() => addArrayItem('achievements', { title: '', organization: '', date: '', category: '', description: '', result: '', link: '' })}
                                            className="w-full py-6 border-4 border-dashed border-slate-50 rounded-[40px] text-slate-300 hover:text-[#14B8A6] hover:border-teal-100 hover:bg-teal-50/20 transition-all font-bold text-[1rem] uppercase tracking-widest flex items-center justify-center gap-4 group"
                                        >
                                            <span className="material-symbols-outlined text-[24px] group-hover:rotate-180 transition-transform duration-500">emoji_events</span>
                                            Log New Achievement Node
                                        </button>
                                    </div>
                                )}

                                {activeSection === 'education' && (
                                    <div className="space-y-8">
                                        {formData.education.map((edu, i) => (
                                            <div key={edu.id} className="p-8 bg-white rounded-[40px] border border-slate-100 shadow-sm relative group/card hover:border-teal-100 transition-all">
                                                <button
                                                    onClick={() => removeArrayItem('education', edu.id)}
                                                    className="absolute top-6 right-6 w-10 h-10 bg-slate-50 text-slate-300 rounded-2xl hover:bg-rose-500 hover:text-white transition-all flex items-center justify-center opacity-0 group-hover/card:opacity-100"
                                                >
                                                    <span className="material-symbols-outlined text-[20px]">close</span>
                                                </button>
                                                <div className="grid grid-cols-2 gap-6">
                                                    <div className="col-span-2 space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1">Academic Registry / Degree</label>
                                                        <input
                                                            value={edu.degree}
                                                            onChange={(e) => updateArrayField('education', edu.id, 'degree', e.target.value)}
                                                            className="w-full bg-slate-50 border-none rounded-2xl p-4 text-[1rem] font-black text-slate-800 uppercase"
                                                            placeholder="B.SC IN COMPUTER SCIENCE"
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1">University / Institute</label>
                                                        <input
                                                            value={edu.school}
                                                            onChange={(e) => updateArrayField('education', edu.id, 'school', e.target.value)}
                                                            className="w-full bg-slate-50 border-none rounded-2xl p-4 text-[1rem] font-bold text-slate-700 uppercase"
                                                            placeholder="THE TECH ACADEMY"
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1">Temporal Lock</label>
                                                        <input
                                                            value={edu.startYear}
                                                            onChange={(e) => updateArrayField('education', edu.id, 'startYear', e.target.value)}
                                                            className="w-full bg-slate-50 border-none rounded-2xl p-4 text-[1rem] font-bold text-slate-700"
                                                            placeholder="2018 - 2022"
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                        <button
                                            onClick={() => addArrayItem('education', { degree: '', school: '', startYear: '', endYear: '', description: '' })}
                                            className="w-full py-6 bg-[#F8FAFC] border-2 border-slate-100 rounded-[32px] text-slate-400 hover:text-[#14B8A6] hover:bg-white transition-all font-bold text-[1rem] uppercase tracking-widest flex items-center justify-center gap-3"
                                        >
                                            <span className="material-symbols-outlined">school</span>
                                            Add New Education
                                        </button>
                                    </div>
                                )}

                                {activeSection === 'references' && (
                                    <div className="space-y-8">
                                        {formData.references.map((ref, i) => (
                                            <div key={ref.id} className="p-8 bg-white rounded-[40px] border border-slate-100 shadow-sm relative group/card hover:border-teal-100 transition-all">
                                                <button
                                                    onClick={() => removeArrayItem('references', ref.id)}
                                                    className="absolute top-6 right-6 w-10 h-10 bg-slate-50 text-slate-300 rounded-2xl hover:bg-rose-500 hover:text-white transition-all flex items-center justify-center opacity-0 group-hover/card:opacity-100"
                                                >
                                                    <span className="material-symbols-outlined text-[20px]">close</span>
                                                </button>
                                                <div className="grid grid-cols-2 gap-6">
                                                    <div className="space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1">Referee Name</label>
                                                        <input
                                                            value={ref.name}
                                                            onChange={(e) => updateArrayField('references', ref.id, 'name', e.target.value)}
                                                            className="w-full bg-slate-50 border-none rounded-2xl p-4 text-[1rem] font-black text-slate-800 uppercase"
                                                            placeholder="DR. SARAH CONNOR"
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1">Designation / Role</label>
                                                        <input
                                                            value={ref.position}
                                                            onChange={(e) => updateArrayField('references', ref.id, 'position', e.target.value)}
                                                            className="w-full bg-slate-50 border-none rounded-2xl p-4 text-[1rem] font-bold text-slate-700 uppercase"
                                                            placeholder="SENIOR RESEARCHER"
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1">Organization</label>
                                                        <input
                                                            value={ref.company}
                                                            onChange={(e) => updateArrayField('references', ref.id, 'company', e.target.value)}
                                                            className="w-full bg-slate-50 border-none rounded-2xl p-4 text-[1rem] font-bold text-slate-700 uppercase"
                                                            placeholder="CYBERDYNE SYSTEMS"
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1">Contact Info (Mail/Phone)</label>
                                                        <input
                                                            value={ref.contact}
                                                            onChange={(e) => updateArrayField('references', ref.id, 'contact', e.target.value)}
                                                            className="w-full bg-slate-50 border-none rounded-2xl p-4 text-[1rem] font-bold text-slate-700"
                                                            placeholder="sarah.c@cyberdyne.io"
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                        <button
                                            onClick={() => addArrayItem('references', { name: '', position: '', company: '', contact: '' })}
                                            className="w-full py-6 bg-[#F8FAFC] border-2 border-slate-100 rounded-[32px] text-slate-400 hover:text-[#14B8A6] hover:bg-white transition-all font-bold text-[1rem] uppercase tracking-widest flex items-center justify-center gap-3"
                                        >
                                            <span className="material-symbols-outlined">groups</span>
                                            Add New Reference
                                        </button>
                                    </div>
                                )}

                                <div className="p-6 text-center text-[0.8125rem] font-black text-slate-300 uppercase tracking-[0.4em] pt-20">
                                    End of {activeSection} configuration node
                                </div>
                            </motion.div>
                        </AnimatePresence>
                    </div>
                </div>

                {/* RIGHT: LIVE PREVIEW */}
                <div className="flex-1 flex flex-col bg-slate-100/50 rounded-[48px] p-10 relative overflow-hidden group shadow-inner">
                    <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-teal-500/5 pointer-events-none"></div>

                    {/* Preview Controls */}
                    <div className="absolute top-10 left-1/2 -translate-x-1/2 z-20 flex bg-white/95 backdrop-blur-xl p-2 rounded-[24px] shadow-[0_20px_50px_rgba(0,0,0,0.1)] border border-white opacity-0 group-hover:opacity-100 transition-all transform translate-y-4 group-hover:translate-y-0 duration-500">
                        <div className="flex items-center gap-1.5 px-4 mr-4 border-r border-slate-100">
                            {colors.map(c => (
                                <button
                                    key={c.hex}
                                    onClick={() => setThemeColor(c.hex)}
                                    className={`w-6 h-6 rounded-full border-2 transition-all transform hover:scale-125 ${themeColor === c.hex ? 'border-slate-900 scale-125 shadow-lg' : 'border-transparent opacity-60'}`}
                                    style={{ backgroundColor: c.hex }}
                                />
                            ))}
                        </div>
                        <button
                            onClick={handleExport}
                            className="px-8 py-3 bg-slate-900 text-white rounded-2xl text-[0.875rem] font-black uppercase tracking-[0.2em] hover:bg-[#0D9488] transition-all flex items-center gap-2 shadow-xl shadow-slate-200"
                        >
                            <span className="material-symbols-outlined text-[16px]">cloud_download</span>
                            SYNTHESIZE PDF
                        </button>
                    </div>

                    {/* The Actual CV Sheet */}
                    <div className="flex-1 overflow-y-auto custom-scrollbar flex justify-center pt-24 pb-12 px-12 relative z-10">
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="w-[210mm] min-h-[297mm] bg-white shadow-2xl rounded-sm overflow-hidden flex flex-col relative"
                            style={{
                                fontFamily: "'Inter', sans-serif",
                                boxShadow: '0 0 50px rgba(0,0,0,0.1)'
                            }}
                        >
                            {/* TOP HEADER SECTION */}
                            <div className="px-[15mm] pt-[15mm] pb-[10mm] border-b border-slate-100 bg-slate-50/30">
                                <div className="flex justify-between items-start">
                                    <div className="flex-1">
                                        <h1 className="text-[32px] font-black text-[#111827] leading-none mb-2 tracking-tight">
                                            {formData.personal.fullName || 'IDENTITY_NODE'}
                                        </h1>
                                        <p className="text-[14px] font-bold text-teal-600 uppercase tracking-[0.2em] mb-4">
                                            {formData.personal.jobTitle || 'CORE_DESIGNATION'}
                                        </p>

                                        <div className="flex flex-wrap gap-y-2 gap-x-4 text-[11px] font-medium text-[#475569]">
                                            {formData.personal.email && (
                                                <span className="flex items-center gap-1.5">
                                                    <span className="material-symbols-outlined text-[14px]">mail</span>
                                                    {formData.personal.email}
                                                </span>
                                            )}
                                            {formData.personal.phone && (
                                                <span className="flex items-center gap-1.5">
                                                    <span className="material-symbols-outlined text-[14px]">call</span>
                                                    {formData.personal.phone}
                                                </span>
                                            )}
                                            {formData.personal.location && (
                                                <span className="flex items-center gap-1.5">
                                                    <span className="material-symbols-outlined text-[14px]">location_on</span>
                                                    {formData.personal.location}
                                                </span>
                                            )}
                                            {formData.personal.linkedin && (
                                                <span className="flex items-center gap-1.5">
                                                    <span className="material-symbols-outlined text-[14px]">link</span>
                                                    {formData.personal.linkedin.replace('linkedin.com/in/', '')}
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Profile Photo if Included */}
                                    {formData.personal.includePhoto && formData.personal.profilePhoto && (
                                        <div className="ml-8">
                                            <div className="w-[35mm] h-[35mm] rounded-2xl overflow-hidden border-4 border-white shadow-xl bg-slate-100 flex items-center justify-center">
                                                <img
                                                    src={formData.personal.profilePhoto}
                                                    alt="Profile"
                                                    className="w-full h-full object-cover"
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* TWO COLUMN GRID */}
                            <div className="flex flex-1">
                                {/* LEFT COLUMN (30%) */}
                                <div className="w-[65mm] px-[10mm] py-[10mm] bg-[#F8FAFC]/50 border-r border-slate-100 flex flex-col gap-10">

                                    {/* Summary Section in Sidebar */}
                                    {formData.personal.summary && (
                                        <section>
                                            <h3 className="text-[11px] font-black text-[#111827] uppercase tracking-widest mb-4 flex items-center gap-2">
                                                <div className="w-1.5 h-1.5 bg-teal-500 rounded-full"></div>
                                                About Me
                                            </h3>
                                            <p className="text-[12px] text-[#475569] leading-relaxed font-medium">
                                                {formData.personal.summary}
                                            </p>
                                        </section>
                                    )}

                                    {/* Skills Section */}
                                    {(formData.skills.technical || formData.skills.soft) && (
                                        <section>
                                            <h3 className="text-[11px] font-black text-[#111827] uppercase tracking-widest mb-4 flex items-center gap-2">
                                                <div className="w-1.5 h-1.5 bg-teal-500 rounded-full"></div>
                                                Expertise
                                            </h3>
                                            <div className="flex flex-wrap gap-2">
                                                {(formData.skills.technical + ',' + formData.skills.soft).split(',').map((skill, i) => skill.trim() && (
                                                    <span key={i} className="px-2 py-1 bg-white border border-slate-200 rounded-md text-[10px] font-bold text-[#1e293b]">
                                                        {skill.trim().toUpperCase()}
                                                    </span>
                                                ))}
                                            </div>
                                        </section>
                                    )}

                                    {/* Certifications Small */}
                                    {formData.certifications.some(c => c.title) && (
                                        <section>
                                            <h3 className="text-[11px] font-black text-[#111827] uppercase tracking-widest mb-4 flex items-center gap-2">
                                                <div className="w-1.5 h-1.5 bg-teal-500 rounded-full"></div>
                                                Credentials
                                            </h3>
                                            <div className="space-y-4">
                                                {formData.certifications.map(cert => cert.title && (
                                                    <div key={cert.id}>
                                                        <p className="text-[11px] font-black text-[#1e293b] leading-tight">{cert.title.toUpperCase()}</p>
                                                        <p className="text-[10px] font-bold text-teal-600">{cert.organization}</p>
                                                    </div>
                                                ))}
                                            </div>
                                        </section>
                                    )}

                                    {/* References Section */}
                                    {formData.references.some(r => r.name) && (
                                        <section>
                                            <h3 className="text-[11px] font-black text-[#111827] uppercase tracking-widest mb-4 flex items-center gap-2">
                                                <div className="w-1.5 h-1.5 bg-teal-500 rounded-full"></div>
                                                References
                                            </h3>
                                            <div className="space-y-5">
                                                {formData.references.map(ref => ref.name && (
                                                    <div key={ref.id} className="space-y-1">
                                                        <p className="text-[11px] font-black text-[#1e293b]">{ref.name.toUpperCase()}</p>
                                                        <p className="text-[10px] font-bold text-[#64748b] leading-tight">
                                                            {ref.position} @ {ref.company}
                                                        </p>
                                                        <p className="text-[10px] font-medium text-teal-600">{ref.contact}</p>
                                                    </div>
                                                ))}
                                            </div>
                                        </section>
                                    )}
                                </div>

                                {/* RIGHT COLUMN (70%) */}
                                <div className="flex-1 px-[15mm] py-[10mm] flex flex-col gap-10">

                                    {/* Experience Section */}
                                    {formData.experience.some(e => e.title) && (
                                        <section>
                                            <h2 className="text-[14px] font-black text-[#111827] uppercase tracking-widest mb-6 border-b-2 border-slate-100 pb-2">
                                                Work Experience
                                            </h2>
                                            <div className="space-y-8">
                                                {formData.experience.map(exp => exp.title && (
                                                    <div key={exp.id} className="relative pl-6 border-l-2 border-slate-50">
                                                        <div className="absolute -left-[5px] top-0 w-2 h-2 bg-slate-200 rounded-full"></div>
                                                        <div className="flex justify-between items-start mb-1">
                                                            <h4 className="text-[13px] font-black text-[#111827]">{exp.title.toUpperCase()}</h4>
                                                            <span className="text-[11px] font-bold text-[#94a3b8]">{exp.startDate}</span>
                                                        </div>
                                                        <p className="text-[11px] font-black text-teal-600 mb-2">{exp.company.toUpperCase()}</p>
                                                        <p className="text-[12px] text-[#475569] leading-relaxed whitespace-pre-line font-medium">
                                                            {exp.description}
                                                        </p>
                                                    </div>
                                                ))}
                                            </div>
                                        </section>
                                    )}

                                    {/* Education Section */}
                                    {formData.education.some(e => e.school) && (
                                        <section>
                                            <h2 className="text-[14px] font-black text-[#111827] uppercase tracking-widest mb-6 border-b-2 border-slate-100 pb-2">
                                                Academic History
                                            </h2>
                                            <div className="space-y-6">
                                                {formData.education.map(edu => edu.school && (
                                                    <div key={edu.id} className="flex justify-between items-start">
                                                        <div>
                                                            <h4 className="text-[13px] font-black text-[#111827]">{edu.school.toUpperCase()}</h4>
                                                            <p className="text-[11px] font-bold text-teal-600">{edu.degree.toUpperCase()}</p>
                                                        </div>
                                                        <span className="text-[11px] font-bold text-[#94a3b8]">{edu.startYear}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </section>
                                    )}

                                    {/* Projects Section */}
                                    {formData.projects.some(p => p.title) && (
                                        <section>
                                            <h2 className="text-[14px] font-black text-[#111827] uppercase tracking-widest mb-6 border-b-2 border-slate-100 pb-2">
                                                Key Projects
                                            </h2>
                                            <div className="space-y-8">
                                                {formData.projects.map(proj => proj.title && (
                                                    <div key={proj.id}>
                                                        <div className="flex justify-between items-start mb-1">
                                                            <h4 className="text-[13px] font-black text-[#111827]">{proj.title.toUpperCase()}</h4>
                                                            <span className="text-[11px] font-bold text-[#94a3b8]">{proj.startDate}</span>
                                                        </div>
                                                        <p className="text-[11px] font-black text-teal-600 mb-2 uppercase tracking-wide">
                                                            {proj.role} @ {proj.organization}
                                                        </p>
                                                        <p className="text-[12px] text-[#475569] leading-relaxed mb-3 font-medium">
                                                            {proj.summary}
                                                        </p>
                                                        {proj.technologies && (
                                                            <div className="flex flex-wrap gap-2">
                                                                {proj.technologies.split(',').map((tech, idx) => tech.trim() && (
                                                                    <span key={idx} className="text-[10px] font-bold text-slate-400">#{tech.trim().toUpperCase()}</span>
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        </section>
                                    )}

                                    {/* Awards Section in Main */}
                                    {formData.achievements.some(a => a.title) && (
                                        <section>
                                            <h2 className="text-[14px] font-black text-[#111827] uppercase tracking-widest mb-6 border-b-2 border-slate-100 pb-2">
                                                Honors & Awards
                                            </h2>
                                            <div className="grid grid-cols-1 gap-4">
                                                {formData.achievements.map(award => award.title && (
                                                    <div key={award.id} className="flex gap-4">
                                                        <div className="w-1 h-auto bg-slate-50 rounded-full"></div>
                                                        <div>
                                                            <p className="text-[12px] font-black text-[#111827]">{award.title.toUpperCase()}</p>
                                                            <p className="text-[11px] font-bold text-teal-600">{award.organization} · {award.date}</p>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </section>
                                    )}
                                </div>
                            </div>

                            {/* Subtle Page Footer */}
                            <div className="absolute bottom-8 right-12 opacity-10">
                                <p className="text-[10px] font-black tracking-widest text-[#111827]">SN-PROTO-A4</p>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CVBuilder;
