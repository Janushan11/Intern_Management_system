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
            summary: ''
        },
        education: [{ id: Date.now(), degree: '', school: '', startYear: '', endYear: '', description: '' }],
        experience: [{ id: Date.now(), title: '', company: '', startDate: '', endDate: '', description: '' }],
        skills: {
            technical: '',
            soft: '',
            languages: ''
        },
        projects: [{ id: Date.now(), title: '', tech: '', description: '', link: '' }],
        certifications: [{ id: Date.now(), name: '', org: '', date: '' }],
        achievements: [{ id: Date.now(), title: '', description: '', year: '' }],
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
    const validateSection = (sectionId) => {
        const errors = {};
        if (sectionId === 'personal') {
            if (!formData.personal.fullName) errors.fullName = 'Identifier required';
            if (!formData.personal.email) errors.email = 'Transmission node (Email) required';
            else if (!/\S+@\S+\.\S+/.test(formData.personal.email)) errors.email = 'Invalid node address';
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
        showToast('Synthesizing CV Architecture...', 'info');
        setTimeout(() => {
            generateCVPDF(formData, themeColor);
            showToast('CV Transmission Ready', 'success');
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
                    <h1 className="text-6xl font-black text-slate-900 tracking-tighter mb-2 uppercase leading-[0.8] animate-in slide-in-from-left duration-700">CV SYNTHESIZER</h1>
                    <p className="text-slate-400 font-black text-[10px] uppercase tracking-[0.3em] ml-1">Professional Identity Construction Engine</p>
                </div>
                <div className="flex gap-4">
                    <button
                        onClick={() => {
                            setFormData({
                                ...formData,
                                personal: {
                                    fullName: 'ELARA VANCE',
                                    jobTitle: 'SYSTEM ARCHITECT',
                                    phone: '+1 (555) 900-1010',
                                    email: 'elara.v@nexus.io',
                                    location: 'NEO TOKYO, JP',
                                    linkedin: 'linkedin.com/in/elaravance',
                                    website: 'elaravance.io',
                                    summary: 'HIGH-PERFORMANCE SYSTEM ARCHITECT WITH 8+ YEARS IN NEURAL NETWORK OPTIMIZATION AND DISTRIBUTED LEDGER GOVERNANCE.'
                                }
                            });
                            showToast('Protocol sequence loaded', 'success');
                        }}
                        className="px-6 py-3 border-2 border-slate-100 rounded-2xl text-[9px] font-black uppercase tracking-widest text-slate-400 hover:border-teal-500 hover:text-teal-600 transition-all shadow-sm"
                    >
                        Load Test Seq
                    </button>
                    <button
                        onClick={handleExport}
                        className="px-8 py-3 bg-slate-900 text-white rounded-2xl text-[9px] font-black uppercase tracking-[0.2em] shadow-2xl shadow-slate-200 active:scale-95 transition-all flex items-center gap-3"
                    >
                        <span className="material-symbols-outlined text-[18px]">publish</span>
                        Authorize Export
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
                                <span className="text-[10px] font-black uppercase tracking-widest">{s.label}</span>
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
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Full Identity</label>
                                            <input
                                                value={formData.personal.fullName}
                                                onChange={(e) => updatePersonal('fullName', e.target.value)}
                                                className={`w-full bg-slate-50 border-2 rounded-3xl p-5 text-sm font-bold text-slate-700 outline-none transition-all ${formErrors.fullName ? 'border-rose-100 ring-8 ring-rose-50' : 'border-transparent focus:border-teal-500/20'}`}
                                                placeholder="ELARA VANCE"
                                            />
                                        </div>
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Mission Title</label>
                                            <input
                                                value={formData.personal.jobTitle}
                                                onChange={(e) => updatePersonal('jobTitle', e.target.value)}
                                                className="w-full bg-slate-50 border-2 border-transparent rounded-3xl p-5 text-sm font-bold text-slate-700 outline-none focus:border-teal-500/20 transition-all font-mono"
                                                placeholder="SYSTEM ARCHITECT"
                                            />
                                        </div>
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Geographic Node</label>
                                            <input
                                                value={formData.personal.location}
                                                onChange={(e) => updatePersonal('location', e.target.value)}
                                                className="w-full bg-slate-50 border-2 border-transparent rounded-3xl p-5 text-sm font-bold text-slate-700 outline-none focus:border-teal-500/20 transition-all"
                                                placeholder="NEO TOKYO, JP"
                                            />
                                        </div>
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Transmission Node (Email)</label>
                                            <input
                                                value={formData.personal.email}
                                                onChange={(e) => updatePersonal('email', e.target.value)}
                                                className={`w-full bg-slate-50 border-2 rounded-3xl p-5 text-sm font-bold text-slate-700 outline-none transition-all ${formErrors.email ? 'border-rose-100 ring-8 ring-rose-50' : 'border-transparent focus:border-teal-500/20'}`}
                                                placeholder="elara.v@nexus.io"
                                            />
                                        </div>
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Direct Link (Phone)</label>
                                            <input
                                                value={formData.personal.phone}
                                                onChange={(e) => updatePersonal('phone', e.target.value)}
                                                className="w-full bg-slate-50 border-2 border-transparent rounded-3xl p-5 text-sm font-bold text-slate-700 outline-none focus:border-teal-500/20 transition-all"
                                                placeholder="+1 (555) 900-1010"
                                            />
                                        </div>
                                        <div className="col-span-2 space-y-3">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Operational Summary</label>
                                            <textarea
                                                value={formData.personal.summary}
                                                onChange={(e) => updatePersonal('summary', e.target.value)}
                                                rows="5"
                                                className="w-full bg-slate-50 border-2 border-transparent rounded-[32px] p-6 text-sm font-bold text-slate-700 outline-none focus:border-teal-500/20 transition-all resize-none shadow-inner"
                                                placeholder="DESCRIBE YOUR CORE ARCHITECTURE AND MISSION EXPERTISE..."
                                            />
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
                                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 text-teal-600/60">Professional Title</label>
                                                        <input
                                                            value={exp.title}
                                                            onChange={(e) => updateArrayField('experience', exp.id, 'title', e.target.value)}
                                                            className="w-full bg-white border-2 border-transparent rounded-2xl p-4 text-sm font-black text-slate-900 shadow-sm focus:border-teal-500/20 outline-none transition-all uppercase"
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Organization</label>
                                                        <input
                                                            value={exp.company}
                                                            onChange={(e) => updateArrayField('experience', exp.id, 'company', e.target.value)}
                                                            className="w-full bg-white border-2 border-transparent rounded-2xl p-4 text-sm font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all uppercase"
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Temporal Range</label>
                                                        <input
                                                            value={exp.startDate}
                                                            onChange={(e) => updateArrayField('experience', exp.id, 'startDate', e.target.value)}
                                                            className="w-full bg-white border-2 border-transparent rounded-2xl p-4 text-sm font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all"
                                                            placeholder="JAN 2022 - PRESENT"
                                                        />
                                                    </div>
                                                    <div className="col-span-2 space-y-2">
                                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Key Responsibilities / Impacts</label>
                                                        <textarea
                                                            value={exp.description}
                                                            onChange={(e) => updateArrayField('experience', exp.id, 'description', e.target.value)}
                                                            rows="4"
                                                            className="w-full bg-white border-2 border-transparent rounded-2xl p-5 text-sm font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all resize-none uppercase leading-relaxed"
                                                            placeholder="• OPTIMIZED LEGACY SYSTEMS RESULTING IN 40% THROUGHPUT GAIN..."
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                        <button
                                            onClick={() => addArrayItem('experience', { title: '', company: '', startDate: '', endDate: '', description: '' })}
                                            className="w-full py-6 border-4 border-dashed border-slate-50 rounded-[40px] text-slate-300 hover:text-teal-600 hover:border-teal-100 hover:bg-teal-50/20 transition-all font-black text-xs uppercase tracking-[0.3em] flex items-center justify-center gap-4 group"
                                        >
                                            <span className="material-symbols-outlined text-[24px] group-hover:rotate-180 transition-transform duration-500">add_circle</span>
                                            Initialize Experience Node
                                        </button>
                                    </div>
                                )}

                                {activeSection === 'skills' && (
                                    <div className="space-y-10">
                                        <div className="p-10 bg-slate-900 rounded-[48px] shadow-2xl relative overflow-hidden group">
                                            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 blur-[80px] rounded-full -mr-32 -mt-32"></div>
                                            <div className="relative z-10 space-y-8">
                                                <div className="space-y-3">
                                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] ml-2">Hard-Tech Stack</label>
                                                    <textarea
                                                        value={formData.skills.technical}
                                                        onChange={(e) => setFormData(prev => ({ ...prev, skills: { ...prev.skills, technical: e.target.value } }))}
                                                        rows="4"
                                                        className="w-full bg-white/5 border-2 border-white/10 rounded-3xl p-6 text-sm font-bold text-white outline-none focus:border-teal-500/40 focus:bg-white/10 transition-all resize-none placeholder:text-slate-700 uppercase"
                                                        placeholder="REACT.JS, NODE.JS, PYTHON, AWS, NEURAL SYNAPSE OPTIMIZATION..."
                                                    />
                                                </div>
                                                <div className="space-y-3">
                                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] ml-2">Soft-Node Governance</label>
                                                    <textarea
                                                        value={formData.skills.soft}
                                                        onChange={(e) => setFormData(prev => ({ ...prev, skills: { ...prev.skills, soft: e.target.value } }))}
                                                        rows="4"
                                                        className="w-full bg-white/5 border-2 border-white/10 rounded-3xl p-6 text-sm font-bold text-white outline-none focus:border-teal-500/40 focus:bg-white/10 transition-all resize-none placeholder:text-slate-700 uppercase"
                                                        placeholder="STRATEGIC LEADERSHIP, CONFLICT RESOLUTION, SYSTEM ARCHITECTURE..."
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-4 p-8 bg-teal-50/50 rounded-[32px] border border-teal-100 text-teal-700">
                                            <span className="material-symbols-outlined text-teal-600 text-[28px]">tips_and_updates</span>
                                            <div>
                                                <p className="text-[11px] font-black uppercase tracking-widest mb-1 leading-none">CV Optimization Tip</p>
                                                <p className="text-[10px] font-bold opacity-80 uppercase leading-tight">Use comma-separated core keywords. The system synthesizer will automatically format them for maximum ATS signal strength.</p>
                                            </div>
                                        </div>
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
                                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Academic Registry / Degree</label>
                                                        <input
                                                            value={edu.degree}
                                                            onChange={(e) => updateArrayField('education', edu.id, 'degree', e.target.value)}
                                                            className="w-full bg-slate-50 border-none rounded-2xl p-4 text-sm font-black text-slate-800 uppercase"
                                                            placeholder="B.SC IN COMPUTER SCIENCE"
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">University / Institute</label>
                                                        <input
                                                            value={edu.school}
                                                            onChange={(e) => updateArrayField('education', edu.id, 'school', e.target.value)}
                                                            className="w-full bg-slate-50 border-none rounded-2xl p-4 text-sm font-bold text-slate-700 uppercase"
                                                            placeholder="THE TECH ACADEMY"
                                                        />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Temporal Lock</label>
                                                        <input
                                                            value={edu.startYear}
                                                            onChange={(e) => updateArrayField('education', edu.id, 'startYear', e.target.value)}
                                                            className="w-full bg-slate-50 border-none rounded-2xl p-4 text-sm font-bold text-slate-700"
                                                            placeholder="2018 - 2022"
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                        <button
                                            onClick={() => addArrayItem('education', { degree: '', school: '', startYear: '', endYear: '', description: '' })}
                                            className="w-full py-6 bg-[#F8FAFC] border-2 border-slate-100 rounded-[32px] text-slate-400 hover:text-teal-600 hover:bg-white transition-all font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-3"
                                        >
                                            <span className="material-symbols-outlined">school</span>
                                            Link Education Node
                                        </button>
                                    </div>
                                )}

                                <div className="p-6 text-center text-[9px] font-black text-slate-300 uppercase tracking-[0.4em] pt-20">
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
                            className="px-8 py-3 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-[#0D9488] transition-all flex items-center gap-2 shadow-xl shadow-slate-200"
                        >
                            <span className="material-symbols-outlined text-[16px]">cloud_download</span>
                            SYNTHESIZE PDF
                        </button>
                    </div>

                    {/* The Actual CV Sheet */}
                    <div className="flex-1 overflow-y-auto no-scrollbar flex justify-center pt-20 pb-12 px-6 relative z-10">
                        <motion.div
                            layout
                            className="w-full max-w-[620px] min-h-[880px] bg-white shadow-[0_40px_80px_-20px_rgba(0,0,0,0.15)] rounded-sm p-14 relative overflow-hidden"
                            initial={{ opacity: 0, y: 40 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, type: 'spring' }}
                        >
                            <div className="absolute top-0 left-0 w-full h-[6px]" style={{ backgroundColor: themeColor }}></div>

                            {/* CV HEADER */}
                            <div className="mb-12 text-center">
                                <h1 className="text-5xl font-black text-slate-900 tracking-tighter mb-2 uppercase leading-none">{formData.personal.fullName || 'IDENTITY NODE'}</h1>
                                <p className="text-sm font-black uppercase tracking-[0.3em] mb-6" style={{ color: themeColor }}>{formData.personal.jobTitle || 'CORE DESIGNATION'}</p>
                                <div className="flex flex-wrap justify-center gap-y-2 gap-x-6 text-[10px] font-black text-slate-400 uppercase tracking-widest border-t border-b border-slate-50 py-4">
                                    <span className="flex items-center gap-2 transition-colors hover:text-slate-900"><span className="material-symbols-outlined text-[14px]">alternate_email</span>{formData.personal.email || 'TRANSMISSION@EMAIL.COM'}</span>
                                    <span className="flex items-center gap-2 transition-colors hover:text-slate-900"><span className="material-symbols-outlined text-[14px]">call</span>{formData.personal.phone || '+000-000-000'}</span>
                                    <span className="flex items-center gap-2 transition-colors hover:text-slate-900"><span className="material-symbols-outlined text-[14px]">hub</span>{formData.personal.location || 'GLOBAL NODE'}</span>
                                </div>
                            </div>

                            {/* CV SUMMARY */}
                            {formData.personal.summary && (
                                <div className="mb-10 animate-in fade-in slide-in-from-top-2">
                                    <h2 className="text-[11px] font-black text-slate-900 uppercase tracking-[0.3em] mb-4 flex items-center gap-3">
                                        OPERATIONAL SUMMARY
                                        <div className="h-[1px] flex-1 bg-slate-100"></div>
                                    </h2>
                                    <p className="text-[11px] text-slate-600 leading-relaxed font-bold uppercase tracking-tight">{formData.personal.summary}</p>
                                </div>
                            )}

                            {/* CV EXPERIENCE */}
                            {formData.experience.some(e => e.title) && (
                                <div className="mb-10 animate-in fade-in slide-in-from-top-4">
                                    <h2 className="text-[11px] font-black text-slate-900 uppercase tracking-[0.3em] mb-5 flex items-center gap-3">
                                        PROFESSIONAL REGISTRY
                                        <div className="h-[1px] flex-1 bg-slate-100"></div>
                                    </h2>
                                    <div className="space-y-8">
                                        {formData.experience.map(exp => exp.title && (
                                            <div key={exp.id} className="relative pl-6 border-l-2 border-slate-50">
                                                <div className="absolute top-0 left-[-6px] w-[10px] h-[10px] rounded-full bg-white border-2 border-slate-200"></div>
                                                <div className="flex justify-between items-start mb-2">
                                                    <h3 className="text-xs font-black text-slate-900 uppercase tracking-tight">{exp.title}</h3>
                                                    <span className="text-[9px] font-black text-slate-300 uppercase italic">{exp.startDate}</span>
                                                </div>
                                                <p className="text-[10px] font-black mb-3 uppercase tracking-widest" style={{ color: themeColor }}>{exp.company}</p>
                                                <p className="text-[10px] text-slate-500 leading-relaxed font-bold whitespace-pre-wrap uppercase tracking-tight opacity-80">{exp.description}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* SKILLS GRID */}
                            {(formData.skills.technical || formData.skills.soft) && (
                                <div className="grid grid-cols-2 gap-10 mb-10 animate-in fade-in slide-in-from-top-6">
                                    {formData.skills.technical && (
                                        <div>
                                            <h2 className="text-[10px] font-black text-slate-900 uppercase tracking-[0.3em] mb-4 flex items-center gap-3">
                                                TECH STACK
                                                <div className="h-[1px] flex-1 bg-slate-100"></div>
                                            </h2>
                                            <p className="text-[10px] text-slate-600 leading-relaxed font-black uppercase tracking-widest">{formData.skills.technical.split(',').join(' • ')}</p>
                                        </div>
                                    )}
                                    {formData.skills.soft && (
                                        <div>
                                            <h2 className="text-[10px] font-black text-slate-900 uppercase tracking-[0.3em] mb-4 flex items-center gap-3">
                                                CORE SOFT
                                                <div className="h-[1px] flex-1 bg-slate-100"></div>
                                            </h2>
                                            <p className="text-[10px] text-slate-600 leading-relaxed font-black uppercase tracking-widest">{formData.skills.soft.split(',').join(' • ')}</p>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* EDUCATION */}
                            {formData.education.some(e => e.degree) && (
                                <div className="mb-10">
                                    <h2 className="text-[11px] font-black text-slate-900 uppercase tracking-[0.3em] mb-5 flex items-center gap-3">
                                        ACADEMIC HISTORY
                                        <div className="h-[1px] flex-1 bg-slate-100"></div>
                                    </h2>
                                    <div className="grid grid-cols-2 gap-6">
                                        {formData.education.map(edu => edu.degree && (
                                            <div key={edu.id}>
                                                <div className="flex justify-between items-start mb-1">
                                                    <h3 className="text-[10px] font-black text-slate-900 uppercase tracking-tight">{edu.degree}</h3>
                                                    <span className="text-[9px] font-black text-slate-300 uppercase">{edu.startYear}</span>
                                                </div>
                                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{edu.school}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div className="absolute bottom-10 left-14 right-14 border-t border-slate-50 pt-6 flex justify-between items-center opacity-30">
                                <p className="text-[8px] font-black text-slate-300 uppercase tracking-[0.5em]">Nexus CV Engine v4.0</p>
                                <p className="text-[8px] font-black text-slate-300 uppercase tracking-[0.5em]">Identity No. {Math.floor(Math.random() * 900000 + 100000)}</p>
                            </div>
                        </motion.div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CVBuilder;
