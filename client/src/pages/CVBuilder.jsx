import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import CVPreviewPanel from '../components/cv/CVPreviewPanel';
import { generateCVPDF } from '../utils/cvPdfGenerator';
import { useEngagement } from '../components/common/GlobalEngagement';
import {
    buildProfilePhotoMeta,
    getSectionErrors,
    SRI_LANKAN_LANGUAGE_PRESETS,
    SRI_LANKAN_LOCATION_SUGGESTIONS,
    validateCVForm,
    validateProfilePhotoFile,
} from '../utils/cvValidation';
import {
    ARRAY_ITEM_TEMPLATES,
    createInitialBuilderSettings,
    createInitialCVData,
    CV_MODE_OPTIONS,
    FONT_OPTIONS,
    getEffectiveThemeColor,
    getModePreset,
    LANGUAGE_LEVEL_SUGGESTIONS,
    mergeWithInitialBuilderSettings,
    mergeWithInitialCVData,
    PAGE_SIZE_OPTIONS,
    EXPORT_MODE_OPTIONS,
    SECTION_METADATA,
    SKILL_LEVEL_SUGGESTIONS,
    SOCIAL_LINK_FIELDS,
    TEMPLATE_OPTIONS,
    TEXT_HELPERS,
    THEME_COLOR_OPTIONS,
} from '../utils/cvBuilderConfig';
import {
    buildDraftPayload,
    deleteNamedDraft,
    downloadJsonBackup,
    downloadTextSummary,
    listNamedDrafts,
    loadAutosavedDraft,
    loadNamedDraft,
    normalizeImportedDraft,
    renameNamedDraft,
    sanitizeFilename,
    saveAutosavedDraft,
    saveNamedDraft,
    validateImportedDraft,
} from '../utils/cvDraftStorage';
import {
    buildTxtSummary,
    calculateCompletion,
    calculateResumeStrength,
    getOnePageGuidance,
    getVisibleOrderedSections,
    hasRenderableSectionData,
} from '../utils/cvBuilderMetrics';

const CVBuilder = () => {
    const { showToast } = useEngagement();
    const restoredDraft = loadAutosavedDraft();
    const restoredState = restoredDraft ? normalizeImportedDraft(restoredDraft) : null;

    // --- State Management ---
<<<<<<< Updated upstream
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
=======
    const [formData, setFormData] = useState(() => restoredState?.formData || createInitialCVData());
    const [builderSettings, setBuilderSettings] = useState(() => restoredState?.settings || createInitialBuilderSettings());
    const [draftName, setDraftName] = useState(() => restoredDraft?.meta?.name || 'My Professional CV');
    const [activeDraftId, setActiveDraftId] = useState(() => restoredDraft?.meta?.draftId || null);
    const [namedDrafts, setNamedDrafts] = useState(() => listNamedDrafts());
    const [saveStatus, setSaveStatus] = useState(restoredDraft ? 'Draft restored' : 'Local autosave ready');
    const [lastSavedAt, setLastSavedAt] = useState(restoredDraft?.savedAt || null);
>>>>>>> Stashed changes

    const [activeSection, setActiveSection] = useState('personal');
    const [showCustomizationPanel, setShowCustomizationPanel] = useState(false);
    const [formErrors, setFormErrors] = useState({});
    const fieldRefs = useRef({});
    const importInputRef = useRef(null);

    const themeColor = getEffectiveThemeColor(builderSettings);
    const colors = THEME_COLOR_OPTIONS.map(({ label: name, value: hex }) => ({ name, hex }));
    const setThemeColor = (value) => updateBuilderSetting('themeColor', value);
    const completion = calculateCompletion(formData, formErrors);
    const resumeStrength = calculateResumeStrength(formData, formErrors, builderSettings.cvMode);
    const onePageGuidance = getOnePageGuidance(formData, builderSettings);
    const visibleOrderedSections = getVisibleOrderedSections(formData, builderSettings);

<<<<<<< Updated upstream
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
=======
    const updateBuilderSetting = (key, value) => {
        setBuilderSettings((prev) => ({ ...prev, [key]: value }));
    };

    const updateSectionVisibility = (sectionId, value) => {
        setBuilderSettings((prev) => ({
>>>>>>> Stashed changes
            ...prev,
            sectionVisibility: {
                ...prev.sectionVisibility,
                [sectionId]: value,
            },
        }));
<<<<<<< Updated upstream
=======
    };

    const moveSectionOrder = (sectionId, direction) => {
        setBuilderSettings((prev) => {
            const currentOrder = [...prev.sectionOrder];
            const index = currentOrder.indexOf(sectionId);
            const targetIndex = direction === 'up' ? index - 1 : index + 1;

            if (index < 0 || targetIndex < 0 || targetIndex >= currentOrder.length) {
                return prev;
            }

            [currentOrder[index], currentOrder[targetIndex]] = [currentOrder[targetIndex], currentOrder[index]];
            return { ...prev, sectionOrder: currentOrder };
        });
    };

    const setFieldRef = (path) => (node) => {
        if (node) {
            fieldRefs.current[path] = node;
            return;
        }

        delete fieldRefs.current[path];
    };

    const getFieldError = (path) => formErrors[path];

    const getFieldClass = (path, baseClass, errorClass = 'border-rose-400 ring-4 ring-rose-100') =>
        `${baseClass} ${getFieldError(path) ? errorClass : ''}`.trim();

    const renderFieldError = (path) =>
        getFieldError(path) ? (
            <p className="text-[0.8125rem] font-black text-rose-500 tracking-wide mt-2 ml-2">
                {getFieldError(path)}
            </p>
        ) : null;

    const syncSectionErrors = (section, nextData) => {
        const sectionErrors = getSectionErrors(nextData, section);
        setFormErrors((prev) => {
            const nextErrors = { ...prev };

            Object.keys(nextErrors).forEach((key) => {
                if (key.startsWith(`${section}.`)) {
                    delete nextErrors[key];
                }
            });

            return { ...nextErrors, ...sectionErrors };
        });
    };

    const revealAndScrollToField = (path) => {
        if (!path) return;

        const [section] = path.split('.');
        setActiveSection(section);

        window.requestAnimationFrame(() => {
            window.setTimeout(() => {
                const node = fieldRefs.current[path];
                if (node) {
                    node.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    if (typeof node.focus === 'function') {
                        node.focus({ preventScroll: true });
                    }
                }
            }, 180);
        });
    };

    const updatePersonal = (field, value) => {
        setFormData((prev) => {
            const nextData = {
                ...prev,
                personal: { ...prev.personal, [field]: value }
            };
            syncSectionErrors('personal', nextData);
            return nextData;
        });
    };

    const appendPersonalText = (field, value) => {
        updatePersonal(field, formData.personal[field] ? `${formData.personal[field]} ${value}`.trim() : value);
    };

    const updateSkills = (field, value) => {
        setFormData((prev) => {
            const nextData = {
                ...prev,
                skills: { ...prev.skills, [field]: value }
            };
            syncSectionErrors('skills', nextData);
            return nextData;
        });
    };

    const appendSkillsValue = (field, value) => {
        const current = formData.skills[field];
        updateSkills(field, current ? `${current}, ${value}` : value);
>>>>>>> Stashed changes
    };

    const updateArrayField = (section, id, field, value) => {
        setFormData((prev) => {
            const nextSection = prev[section].map((item) => {
                if (item.id !== id) return item;

                const updatedItem = { ...item, [field]: value };

                if (section === 'projects' && field === 'currentlyWorking' && value) {
                    updatedItem.endDate = '';
                }

                if (section === 'experience' && field === 'currentlyWorking' && value) {
                    updatedItem.endDate = '';
                }

                return updatedItem;
            });

            const nextData = {
                ...prev,
                [section]: nextSection,
            };

            syncSectionErrors(section, nextData);
            return nextData;
        });
    };

    const addArrayItem = (section, template) => {
        setFormData(prev => {
            const nextData = {
                ...prev,
                [section]: [...prev[section], { ...(typeof template === 'function' ? template() : template), id: template?.id || Date.now() }]
            };
            syncSectionErrors(section, nextData);
            return nextData;
        });
        showToast(`New ${section} node initialized`, 'info');
    };

    const duplicateArrayItem = (section, id) => {
        setFormData((prev) => {
            const itemToDuplicate = prev[section].find((item) => item.id === id);
            if (!itemToDuplicate) return prev;

            const templateFactory = ARRAY_ITEM_TEMPLATES[section];
            const nextItem = {
                ...(typeof templateFactory === 'function' ? templateFactory() : { id: Date.now() }),
                ...itemToDuplicate,
                id: Date.now() + Math.floor(Math.random() * 1000),
            };
            const nextData = {
                ...prev,
                [section]: [...prev[section], nextItem],
            };
            syncSectionErrors(section, nextData);
            return nextData;
        });
        showToast(`${section} entry duplicated`, 'success');
    };

    const removeArrayItem = (section, id) => {
        setFormData(prev => {
            const nextData = {
                ...prev,
                [section]: prev[section].filter(item => item.id !== id)
            };
            syncSectionErrors(section, nextData);
            return nextData;
        });
        showToast(`${section} node extracted`, 'error');
    };

    const insertArrayText = (section, id, field, value) => {
        const target = formData[section].find((item) => item.id === id);
        updateArrayField(section, id, field, target?.[field] ? `${target[field]} ${value}`.trim() : value);
    };

    const handleDraftSave = () => {
        const record = saveNamedDraft(draftName, buildDraftPayload(formData, builderSettings, { draftId: activeDraftId, name: draftName }));
        setActiveDraftId(record.id);
        setNamedDrafts(listNamedDrafts());
        setSaveStatus(`Saved as "${record.name}"`);
        showToast(`Saved draft: ${record.name}`, 'success');
    };

    const handleDraftLoad = (draftId) => {
        const payload = loadNamedDraft(draftId);
        if (!payload) {
            showToast('Selected draft could not be loaded.', 'error');
            return;
        }
<<<<<<< Updated upstream
        showToast('Synthesizing CV Architecture...', 'info');
        setTimeout(() => {
            generateCVPDF(formData, themeColor);
            showToast('CV Transmission Ready', 'success');
=======

        const normalized = normalizeImportedDraft(payload);
        setFormData(mergeWithInitialCVData(normalized.formData));
        setBuilderSettings(mergeWithInitialBuilderSettings(normalized.settings));
        setDraftName(payload.meta?.name || 'Loaded CV');
        setActiveDraftId(draftId);
        setNamedDrafts(listNamedDrafts());
        setFormErrors({});
        setSaveStatus(`Loaded draft "${payload.meta?.name || 'CV'}"`);
        showToast('Draft loaded successfully.', 'success');
    };

    const handleDraftDelete = (draftId) => {
        setNamedDrafts(deleteNamedDraft(draftId));
        if (activeDraftId === draftId) {
            setActiveDraftId(null);
        }
        showToast('Draft deleted.', 'info');
    };

    const handleDraftRename = (draftId) => {
        const current = namedDrafts.find((draft) => draft.id === draftId);
        const nextName = window.prompt('Rename this CV draft', current?.name || 'Professional CV');
        if (!nextName) return;
        setNamedDrafts(renameNamedDraft(draftId, nextName));
        if (activeDraftId === draftId) {
            setDraftName(nextName);
        }
        showToast('Draft renamed.', 'success');
    };

    const handleJsonImport = async (event) => {
        const file = event.target.files?.[0];
        if (!file) return;

        try {
            const text = await file.text();
            const parsed = JSON.parse(text);
            if (!validateImportedDraft(parsed)) {
                showToast('Imported JSON is not a valid CV draft.', 'error');
                return;
            }

            const normalized = normalizeImportedDraft(parsed);
            setFormData(mergeWithInitialCVData(normalized.formData));
            setBuilderSettings(mergeWithInitialBuilderSettings(normalized.settings));
            setDraftName(parsed.meta?.name || file.name.replace(/\.json$/i, ''));
            setActiveDraftId(parsed.meta?.draftId || null);
            setFormErrors({});
            showToast('JSON draft imported successfully.', 'success');
        } catch (error) {
            showToast('Could not import that JSON file.', 'error');
        } finally {
            event.target.value = '';
        }
    };

    const handleJsonExport = () => {
        downloadJsonBackup(builderSettings.exportFileName || formData.personal.fullName || draftName, buildDraftPayload(formData, builderSettings, { draftId: activeDraftId, name: draftName }));
        showToast('JSON backup downloaded.', 'success');
    };

    const handleTxtExport = () => {
        downloadTextSummary(builderSettings.exportFileName || formData.personal.fullName || draftName, buildTxtSummary(formData, builderSettings));
        showToast('TXT summary downloaded.', 'success');
    };

    const handlePrint = () => {
        window.print();
    };

    useEffect(() => {
        const payload = buildDraftPayload(formData, builderSettings, { draftId: activeDraftId, name: draftName });
        setSaveStatus('Saving draft...');
        const timer = window.setTimeout(() => {
            saveAutosavedDraft(payload);
            setLastSavedAt(payload.savedAt);
            setSaveStatus('Draft saved locally');
        }, 700);

        return () => window.clearTimeout(timer);
    }, [formData, builderSettings, activeDraftId, draftName]);

    const handleProfilePhotoChange = (e) => {
        const file = e.target.files?.[0];
        const fileError = validateProfilePhotoFile(file);

        if (fileError) {
            setFormErrors((prev) => ({ ...prev, 'personal.profilePhoto': fileError }));
            showToast('Please upload a JPG, JPEG, PNG, or WEBP image.', 'error');
            return;
        }

        if (!file) {
            updatePersonal('profilePhoto', null);
            updatePersonal('profilePhotoMeta', null);
            return;
        }

        const reader = new FileReader();
        reader.onloadend = () => {
            setFormData((prev) => {
                const originalDataUrl = reader.result;
                const nextData = {
                    ...prev,
                    personal: {
                        ...prev.personal,
                        profilePhoto: originalDataUrl,
                        profilePhotoMeta: {
                            ...buildProfilePhotoMeta(file),
                            originalDataUrl,
                            crop: {
                                zoom: 1,
                                x: 50,
                                y: 50,
                            },
                        },
                    },
                };
                syncSectionErrors('personal', nextData);
                return nextData;
            });
        };
        reader.readAsDataURL(file);
    };

    const applyProfilePhotoEditor = async () => {
        const originalDataUrl = formData.personal.profilePhotoMeta?.originalDataUrl || formData.personal.profilePhoto;
        const crop = formData.personal.profilePhotoMeta?.crop;
        if (!originalDataUrl || !crop) return;

        const image = new Image();
        image.src = originalDataUrl;

        await new Promise((resolve, reject) => {
            image.onload = resolve;
            image.onerror = reject;
        });

        const canvas = document.createElement('canvas');
        const size = Math.min(image.width, image.height);
        canvas.width = size;
        canvas.height = size;
        const context = canvas.getContext('2d');
        const zoom = crop.zoom || 1;
        const cropWidth = size / zoom;
        const cropHeight = size / zoom;
        const offsetX = ((crop.x || 50) / 100) * Math.max(0, image.width - cropWidth);
        const offsetY = ((crop.y || 50) / 100) * Math.max(0, image.height - cropHeight);

        context.drawImage(image, offsetX, offsetY, cropWidth, cropHeight, 0, 0, size, size);
        const croppedDataUrl = canvas.toDataURL('image/jpeg', 0.92);

        setFormData((prev) => ({
            ...prev,
            personal: {
                ...prev.personal,
                profilePhoto: croppedDataUrl,
                profilePhotoMeta: {
                    ...prev.personal.profilePhotoMeta,
                    originalDataUrl,
                    crop,
                },
            },
        }));
        showToast('Photo crop applied.', 'success');
    };

    const removeProfilePhoto = () => {
        setFormData((prev) => ({
            ...prev,
            personal: {
                ...prev.personal,
                profilePhoto: null,
                profilePhotoMeta: null,
            },
        }));
    };

    const buildExportPayload = async () => {
        let exportData = mergeWithInitialCVData(formData);
        const originalDataUrl = exportData.personal.profilePhotoMeta?.originalDataUrl;
        const crop = exportData.personal.profilePhotoMeta?.crop;

        if (exportData.personal.includePhoto && originalDataUrl && crop) {
            const image = new Image();
            image.src = originalDataUrl;
            await new Promise((resolve, reject) => {
                image.onload = resolve;
                image.onerror = reject;
            });

            const canvas = document.createElement('canvas');
            const size = Math.min(image.width, image.height);
            canvas.width = size;
            canvas.height = size;
            const context = canvas.getContext('2d');
            const zoom = crop.zoom || 1;
            const cropWidth = size / zoom;
            const cropHeight = size / zoom;
            const offsetX = ((crop.x || 50) / 100) * Math.max(0, image.width - cropWidth);
            const offsetY = ((crop.y || 50) / 100) * Math.max(0, image.height - cropHeight);
            context.drawImage(image, offsetX, offsetY, cropWidth, cropHeight, 0, 0, size, size);

            exportData = {
                ...exportData,
                personal: {
                    ...exportData.personal,
                    profilePhoto: canvas.toDataURL('image/jpeg', 0.92),
                },
            };
        }

        return exportData;
    };

    const handleExport = async () => {
        const { normalizedData, errors, firstInvalidPath } = validateCVForm(formData);
        setFormData(normalizedData);
        setFormErrors(errors);

        if (firstInvalidPath) {
            showToast('Please fix the highlighted CV fields before exporting.', 'error');
            revealAndScrollToField(firstInvalidPath);
            return;
        }

        showToast('Generating your CV...', 'info');
        const exportData = await buildExportPayload();
        setTimeout(() => {
            generateCVPDF(exportData, {
                themeColor,
                template: builderSettings.selectedTemplate,
                fontFamily: builderSettings.fontFamily,
                headingFontSize: builderSettings.headingFontSize,
                bodyFontSize: builderSettings.bodyFontSize,
                pageSize: builderSettings.pageSize,
                sectionOrder: builderSettings.sectionOrder,
                sectionVisibility: builderSettings.sectionVisibility,
                exportMode: builderSettings.exportMode,
                photoShape: builderSettings.photoShape,
                cvMode: builderSettings.cvMode,
                fileName: sanitizeFilename(builderSettings.exportFileName || formData.personal.fullName || draftName),
            });
            showToast('CV Downloaded Successfully', 'success');
>>>>>>> Stashed changes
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
        <div className="w-full flex flex-col min-h-[calc(100vh-120px)] animate-in fade-in duration-700 print:min-h-0">
            <input ref={importInputRef} type="file" accept=".json,application/json" className="hidden" onChange={handleJsonImport} />
            {/* LARGE COMMAND HEADER */}
<<<<<<< Updated upstream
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
=======
            <div className="mb-8 grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,0.85fr)_minmax(0,0.95fr)_minmax(360px,1.1fr)] print:hidden">
                <div className="p-7 xl:p-8 rounded-[40px] bg-white border border-slate-100 shadow-2xl shadow-slate-200/50 flex flex-col justify-between">
                    <div className="space-y-4">
                        <div>
                            <h1 className="text-dashboard-title leading-none mb-1.5 ml-1">CV Builder</h1>
                            <p className="text-base font-medium text-[#475569] mt-2 ml-1 max-w-3xl">Build a polished Sri Lankan-ready resume with live templates, draft recovery, validation, and a larger real-time preview workspace.</p>
                        </div>
                        <div className="rounded-[28px] bg-slate-50 p-5 border border-slate-100">
                            <p className="text-[0.75rem] font-black uppercase tracking-[0.2em] text-slate-400">Workspace Summary</p>
                            <div className="mt-4 grid gap-4 sm:grid-cols-3">
                                <div>
                                    <p className="text-3xl font-black text-slate-900">{visibleOrderedSections.length}</p>
                                    <p className="text-sm font-semibold text-slate-500">visible sections</p>
                                </div>
                                <div>
                                    <p className="text-3xl font-black text-slate-900">{builderSettings.selectedTemplate}</p>
                                    <p className="text-sm font-semibold text-slate-500">active template</p>
                                </div>
                                <div>
                                    <p className="text-3xl font-black text-slate-900">{builderSettings.pageSize.toUpperCase()}</p>
                                    <p className="text-sm font-semibold text-slate-500">export page size</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                        <button
                            onClick={() => {
                                setFormData(mergeWithInitialCVData({
                                    personal: {
                                        includePhoto: false,
                                        profilePhoto: null,
                                        profilePhotoMeta: null,
                                        fullName: 'Janushan Perera',
                                        jobTitle: 'Software Engineering Intern',
                                        phone: '0771234567',
                                        email: 'janushan.perera@gmail.com',
                                        location: 'Colombo',
                                        linkedin: 'https://www.linkedin.com/in/janushan-perera',
                                        github: 'https://github.com/janushan',
                                        website: 'https://janushan.dev',
                                        summary: 'Motivated software engineering undergraduate with practical MERN experience, strong communication skills, and a track record of building polished academic and portfolio projects.',
                                    },
                                    experience: [{
                                        ...ARRAY_ITEM_TEMPLATES.experience(),
                                        title: 'Software Engineering Intern',
                                        company: 'Tech Lanka',
                                        startDate: '2024-01',
                                        endDate: '2024-08',
                                        description: 'Developed responsive React interfaces, fixed frontend defects, and coordinated with backend developers to deliver core internship portal features.',
                                    }],
                                    education: [{
                                        ...ARRAY_ITEM_TEMPLATES.education(),
                                        degree: 'BSc in Information Technology',
                                        school: 'University of Colombo',
                                        startYear: '2021',
                                        endYear: '2025',
                                        description: 'Focused on software engineering, web development, UI engineering, and collaborative coursework.',
                                    }],
                                    skills: {
                                        technical: 'React - Advanced, Node.js - Intermediate, MongoDB - Intermediate',
                                        soft: 'Communication - Good, Teamwork - Good',
                                        languages: 'English - Professional, Sinhala - Native',
                                    },
                                }));
                                setFormErrors({});
                                showToast('Professional sample loaded.', 'success');
                            }}
                            className="px-5 py-3 border-2 border-slate-100 rounded-2xl text-[0.8125rem] font-black uppercase tracking-widest text-slate-500 hover:border-teal-500 hover:text-teal-600 transition-all shadow-sm"
                        >
                            Load Sample
                        </button>
                        <button
                            onClick={handleDraftSave}
                            className="px-5 py-3 border-2 border-slate-100 rounded-2xl text-[0.8125rem] font-black uppercase tracking-widest text-slate-500 hover:border-slate-900 hover:text-slate-900 transition-all shadow-sm"
                        >
                            Save Draft
                        </button>
                        <button
                            onClick={() => importInputRef.current?.click()}
                            className="px-5 py-3 border-2 border-slate-100 rounded-2xl text-[0.8125rem] font-black uppercase tracking-widest text-slate-500 hover:border-slate-900 hover:text-slate-900 transition-all shadow-sm"
                        >
                            Import JSON
                        </button>
                        <button
                            onClick={handleExport}
                            disabled={Object.keys(formErrors).length > 0}
                            className="px-6 py-3 bg-slate-900 text-white rounded-2xl text-[0.875rem] font-black uppercase tracking-[0.2em] shadow-2xl shadow-slate-200 active:scale-95 transition-all flex items-center justify-center gap-3 disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                            <span className="material-symbols-outlined text-[18px]">publish</span>
                            Download PDF
                        </button>
                    </div>
                </div>

                <div className="rounded-[36px] bg-white border border-slate-100 shadow-xl shadow-slate-200/40 p-6 xl:p-7 flex flex-col justify-between">
                    <div>
                        <p className="text-[0.75rem] font-black uppercase tracking-[0.2em] text-slate-400">Progress</p>
                        <div className="mt-4 flex items-end justify-between gap-3">
                            <p className="text-4xl font-black text-slate-900">{completion}%</p>
                            <p className="text-sm font-semibold text-slate-500">ready to export</p>
                        </div>
                        <div className="mt-4 h-3 rounded-full bg-slate-200 overflow-hidden">
                            <div className="h-full rounded-full transition-all" style={{ width: `${completion}%`, backgroundColor: themeColor }} />
                        </div>
                    </div>
                    <p className="mt-5 text-sm font-medium text-slate-500">Live completion updates keep the builder focused on what still needs attention.</p>
                </div>

                <div className="rounded-[36px] bg-white border border-slate-100 shadow-xl shadow-slate-200/40 p-6 xl:p-7 flex flex-col justify-between">
                    <div>
                        <p className="text-[0.75rem] font-black uppercase tracking-[0.2em] text-slate-400">Strength & Status</p>
                        <div className="mt-4 flex items-end justify-between gap-3">
                            <p className="text-4xl font-black text-slate-900">{resumeStrength.label}</p>
                            <p className="text-sm font-semibold text-slate-500">{resumeStrength.score}/100</p>
                        </div>
                        <p className="mt-4 text-sm font-medium text-slate-500">{resumeStrength.reasons[0] || 'Your CV is in strong shape.'}</p>
                    </div>
                    <div className="mt-5 rounded-[24px] bg-slate-50 border border-slate-100 px-4 py-4">
                        <p className="text-[0.72rem] font-black uppercase tracking-[0.18em] text-slate-400">Draft Status</p>
                        <div className="mt-2 flex items-center justify-between gap-3">
                            <p className="text-sm font-black text-slate-900">{saveStatus}</p>
                            <p className="text-xs font-semibold text-slate-500">{lastSavedAt ? new Date(lastSavedAt).toLocaleTimeString() : 'Not yet'}</p>
                        </div>
                    </div>
                </div>

                <div className="p-6 xl:p-7 rounded-[36px] bg-white border border-slate-100 shadow-xl shadow-slate-200/40">
                    <div className="flex items-center justify-between gap-4 mb-4">
                        <div>
                            <p className="text-[0.75rem] font-black uppercase tracking-[0.25em] text-slate-400">Draft Manager</p>
                            <h2 className="text-lg font-black text-slate-900 mt-2">Named Resume Drafts</h2>
                        </div>
                        <span className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">{namedDrafts.length} saved</span>
                    </div>
                    <input
                        value={draftName}
                        onChange={(e) => setDraftName(e.target.value)}
                        className="w-full bg-slate-50 border-2 border-transparent rounded-2xl px-4 py-3 text-sm font-bold text-slate-700 outline-none focus:border-slate-300"
                        placeholder="Software Engineer CV"
                    />
                    <div className="mt-4 space-y-3 max-h-40 overflow-y-auto custom-scrollbar">
                        {namedDrafts.length === 0 ? (
                            <p className="text-sm font-medium text-slate-400">No named drafts yet. Save one to switch between CV versions.</p>
                        ) : (
                            namedDrafts.map((draft) => (
                                <div key={draft.id} className="rounded-2xl border border-slate-100 p-3 bg-slate-50 flex items-center justify-between gap-3">
                                    <div>
                                        <p className="text-sm font-black text-slate-900">{draft.name}</p>
                                        <p className="text-xs font-medium text-slate-400">{new Date(draft.savedAt).toLocaleString()}</p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button onClick={() => handleDraftLoad(draft.id)} className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-black uppercase tracking-wide text-slate-600">Load</button>
                                        <button onClick={() => handleDraftRename(draft.id)} className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-black uppercase tracking-wide text-slate-600">Rename</button>
                                        <button onClick={() => handleDraftDelete(draft.id)} className="px-3 py-2 rounded-xl bg-white border border-rose-100 text-xs font-black uppercase tracking-wide text-rose-500">Delete</button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
>>>>>>> Stashed changes
                </div>
            </div>

            <div className="flex-1 grid gap-6 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] 2xl:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] items-stretch overflow-visible xl:overflow-hidden print:block">
                <div className="min-w-0 flex flex-col bg-white rounded-[48px] border border-slate-100 shadow-2xl shadow-slate-200/50 overflow-hidden print:hidden xl:min-h-[calc(100vh-290px)]">
                    <div className="p-7 xl:p-8 bg-[#F8FAFC] border-b border-slate-100 space-y-5">
                        <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
                            <div>
                                <p className="text-[0.75rem] font-black uppercase tracking-[0.24em] text-slate-400">CV Details</p>
                                <h2 className="text-2xl font-black text-slate-900 mt-2">Enter your resume content</h2>
                                <p className="text-sm font-medium text-slate-500 mt-2 max-w-2xl">Fill in your CV details on the left and watch the document update instantly on the right. Customization settings are available below this workspace.</p>
                            </div>
                            <button
                                onClick={() => setShowCustomizationPanel((prev) => !prev)}
                                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl border border-slate-200 bg-white text-[0.8125rem] font-black uppercase tracking-[0.18em] text-slate-600 hover:border-slate-300 hover:text-slate-900 transition-all"
                            >
                                <span className="material-symbols-outlined text-[18px]">{showCustomizationPanel ? 'expand_less' : 'tune'}</span>
                                {showCustomizationPanel ? 'Hide Customization' : 'Open Customization'}
                            </button>
                        </div>
                    </div>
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
                    <div className="flex-1 overflow-y-auto p-8 xl:p-10 2xl:p-12 custom-scrollbar">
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
                                                ref={setFieldRef('personal.fullName')}
                                                value={formData.personal.fullName}
                                                onChange={(e) => updatePersonal('fullName', e.target.value)}
<<<<<<< Updated upstream
                                                className={`w-full bg-slate-50 border-2 rounded-3xl p-5 text-sm font-bold text-slate-700 outline-none transition-all ${formErrors.fullName ? 'border-rose-100 ring-8 ring-rose-50' : 'border-transparent focus:border-teal-500/20'}`}
                                                placeholder="ELARA VANCE"
                                            />
=======
                                                className={getFieldClass('personal.fullName', 'w-full bg-slate-50 border-2 border-transparent rounded-3xl p-5 text-[1rem] font-bold text-slate-700 outline-none transition-all focus:border-teal-500/20')}
                                                placeholder="Kasun Perera"
                                            />
                                            {renderFieldError('personal.fullName')}
>>>>>>> Stashed changes
                                        </div>
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Mission Title</label>
                                            <input
                                                ref={setFieldRef('personal.jobTitle')}
                                                value={formData.personal.jobTitle}
                                                onChange={(e) => updatePersonal('jobTitle', e.target.value)}
<<<<<<< Updated upstream
                                                className="w-full bg-slate-50 border-2 border-transparent rounded-3xl p-5 text-sm font-bold text-slate-700 outline-none focus:border-teal-500/20 transition-all font-mono"
                                                placeholder="SYSTEM ARCHITECT"
=======
                                                className={getFieldClass('personal.jobTitle', 'w-full bg-slate-50 border-2 border-transparent rounded-3xl p-5 text-[1rem] font-bold text-slate-700 outline-none focus:border-teal-500/20 transition-all')}
                                                placeholder="Software Engineering Intern"
>>>>>>> Stashed changes
                                            />
                                            {renderFieldError('personal.jobTitle')}
                                        </div>
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Geographic Node</label>
                                            <input
                                                ref={setFieldRef('personal.location')}
                                                list="sri-lankan-locations"
                                                value={formData.personal.location}
                                                onChange={(e) => updatePersonal('location', e.target.value)}
<<<<<<< Updated upstream
                                                className="w-full bg-slate-50 border-2 border-transparent rounded-3xl p-5 text-sm font-bold text-slate-700 outline-none focus:border-teal-500/20 transition-all"
                                                placeholder="NEO TOKYO, JP"
=======
                                                className={getFieldClass('personal.location', 'w-full bg-slate-50 border-2 border-transparent rounded-3xl p-5 text-[1rem] font-bold text-slate-700 outline-none focus:border-teal-500/20 transition-all')}
                                                placeholder="Colombo"
>>>>>>> Stashed changes
                                            />
                                            <datalist id="sri-lankan-locations">
                                                {SRI_LANKAN_LOCATION_SUGGESTIONS.map((location) => (
                                                    <option key={location} value={location} />
                                                ))}
                                            </datalist>
                                            {renderFieldError('personal.location')}
                                        </div>
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Transmission Node (Email)</label>
                                            <input
                                                ref={setFieldRef('personal.email')}
                                                type="email"
                                                value={formData.personal.email}
                                                onChange={(e) => updatePersonal('email', e.target.value)}
<<<<<<< Updated upstream
                                                className={`w-full bg-slate-50 border-2 rounded-3xl p-5 text-sm font-bold text-slate-700 outline-none transition-all ${formErrors.email ? 'border-rose-100 ring-8 ring-rose-50' : 'border-transparent focus:border-teal-500/20'}`}
                                                placeholder="elara.v@nexus.io"
                                            />
=======
                                                className={getFieldClass('personal.email', 'w-full bg-slate-50 border-2 border-transparent rounded-3xl p-5 text-[1rem] font-bold text-slate-700 outline-none transition-all focus:border-teal-500/20')}
                                                placeholder="kasun.perera@gmail.com"
                                            />
                                            {renderFieldError('personal.email')}
>>>>>>> Stashed changes
                                        </div>
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Direct Link (Phone)</label>
                                            <input
                                                ref={setFieldRef('personal.phone')}
                                                value={formData.personal.phone}
                                                onChange={(e) => updatePersonal('phone', e.target.value)}
<<<<<<< Updated upstream
                                                className="w-full bg-slate-50 border-2 border-transparent rounded-3xl p-5 text-sm font-bold text-slate-700 outline-none focus:border-teal-500/20 transition-all"
                                                placeholder="+1 (555) 900-1010"
                                            />
=======
                                                className={getFieldClass('personal.phone', 'w-full bg-slate-50 border-2 border-transparent rounded-3xl p-5 text-[1rem] font-bold text-slate-700 outline-none transition-all focus:border-teal-500/20')}
                                                placeholder="0771234567"
                                            />
                                            {renderFieldError('personal.phone')}
                                        </div>
                                        <div className="space-y-3">
                                            <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">LinkedIn Profile</label>
                                            <input
                                                ref={setFieldRef('personal.linkedin')}
                                                type="url"
                                                value={formData.personal.linkedin}
                                                onChange={(e) => updatePersonal('linkedin', e.target.value)}
                                                className={getFieldClass('personal.linkedin', 'w-full bg-slate-50 border-2 border-transparent rounded-3xl p-5 text-[1rem] font-bold text-slate-700 outline-none transition-all focus:border-teal-500/20')}
                                                placeholder="https://www.linkedin.com/in/kasun-perera"
                                            />
                                            {renderFieldError('personal.linkedin')}
                                        </div>
                                        <div className="space-y-3">
                                            <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Portfolio / Website</label>
                                            <input
                                                ref={setFieldRef('personal.website')}
                                                type="url"
                                                value={formData.personal.website}
                                                onChange={(e) => updatePersonal('website', e.target.value)}
                                                className={getFieldClass('personal.website', 'w-full bg-slate-50 border-2 border-transparent rounded-3xl p-5 text-[1rem] font-bold text-slate-700 outline-none transition-all focus:border-teal-500/20')}
                                                placeholder="https://kasunperera.dev"
                                            />
                                            {renderFieldError('personal.website')}
                                        </div>
                                        <div className="col-span-2 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                                            {SOCIAL_LINK_FIELDS.filter((field) => !['linkedin', 'website'].includes(field.key)).map((field) => (
                                                <div key={field.key} className="space-y-3">
                                                    <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">{field.label}</label>
                                                    <input
                                                        ref={setFieldRef(`personal.${field.key}`)}
                                                        type="url"
                                                        value={formData.personal[field.key] || ''}
                                                        onChange={(e) => updatePersonal(field.key, e.target.value)}
                                                        className={getFieldClass(`personal.${field.key}`, 'w-full bg-slate-50 border-2 border-transparent rounded-3xl p-5 text-[1rem] font-bold text-slate-700 outline-none transition-all focus:border-teal-500/20')}
                                                        placeholder={field.placeholder}
                                                    />
                                                    {renderFieldError(`personal.${field.key}`)}
                                                </div>
                                            ))}
>>>>>>> Stashed changes
                                        </div>
                                        <div className="col-span-2 space-y-3">
                                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-2">Operational Summary</label>
                                            <textarea
                                                ref={setFieldRef('personal.summary')}
                                                value={formData.personal.summary}
                                                onChange={(e) => updatePersonal('summary', e.target.value)}
                                                rows="5"
<<<<<<< Updated upstream
                                                className="w-full bg-slate-50 border-2 border-transparent rounded-[32px] p-6 text-sm font-bold text-slate-700 outline-none focus:border-teal-500/20 transition-all resize-none shadow-inner"
                                                placeholder="DESCRIBE YOUR CORE ARCHITECTURE AND MISSION EXPERTISE..."
=======
                                                maxLength={500}
                                                className={getFieldClass('personal.summary', 'w-full bg-slate-50 border-2 border-transparent rounded-[32px] p-6 text-[1rem] font-bold text-slate-700 outline-none focus:border-teal-500/20 transition-all resize-none shadow-inner')}
                                                placeholder="Summarize your background, strengths, and internship value in 30 to 500 characters."
>>>>>>> Stashed changes
                                            />
                                            <div className="flex items-center justify-between px-2">
                                                {renderFieldError('personal.summary')}
                                                <p className="text-[0.75rem] font-bold text-slate-400 ml-auto">
                                                    {formData.personal.summary.length}/500
                                                </p>
                                            </div>
                                            <div className="flex flex-wrap gap-2 px-2">
                                                {TEXT_HELPERS.summarySamples.map((sample, index) => (
                                                    <button
                                                        key={index}
                                                        onClick={() => updatePersonal('summary', sample)}
                                                        className="px-3 py-2 rounded-2xl bg-white border border-slate-200 text-[0.72rem] font-black uppercase tracking-wide text-slate-500 hover:text-teal-600 hover:border-teal-200"
                                                    >
                                                        Sample {index + 1}
                                                    </button>
                                                ))}
                                                {TEXT_HELPERS.actionVerbs.slice(0, 4).map((verb) => (
                                                    <button
                                                        key={verb}
                                                        onClick={() => appendPersonalText('summary', `${verb.toLowerCase()} solutions that improved usability and delivery quality.`)}
                                                        className="px-3 py-2 rounded-2xl bg-teal-50 border border-teal-100 text-[0.72rem] font-black uppercase tracking-wide text-teal-700"
                                                    >
                                                        {verb}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
<<<<<<< Updated upstream
=======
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
                                                <div className="animate-in fade-in slide-in-from-top-4 space-y-5">
                                                    <label className={getFieldClass('personal.profilePhoto', 'group relative flex flex-col items-center justify-center w-full h-48 border-4 border-dashed border-slate-50 rounded-[40px] hover:border-teal-100 hover:bg-teal-50/20 transition-all cursor-pointer overflow-hidden', 'border-rose-300 ring-4 ring-rose-100')}>
                                                        {formData.personal.profilePhoto ? (
                                                            <>
                                                                <img
                                                                    src={formData.personal.profilePhoto}
                                                                    alt="Profile"
                                                                    className={`w-full h-full object-cover transition-transform ${builderSettings.photoShape === 'round' ? 'rounded-full' : ''}`}
                                                                    style={{
                                                                        transform: `scale(${formData.personal.profilePhotoMeta?.crop?.zoom || 1})`,
                                                                        objectPosition: `${formData.personal.profilePhotoMeta?.crop?.x || 50}% ${formData.personal.profilePhotoMeta?.crop?.y || 50}%`,
                                                                    }}
                                                                />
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
                                                            ref={setFieldRef('personal.profilePhoto')}
                                                            type="file"
                                                            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                                                            className="hidden"
                                                            onChange={handleProfilePhotoChange}
                                                        />
                                                    </label>
                                                    {renderFieldError('personal.profilePhoto')}
                                                    {formData.personal.profilePhoto && (
                                                        <div className="space-y-4">
                                                            <div className="grid gap-4 md:grid-cols-3">
                                                                <div className="space-y-2">
                                                                    <label className="text-[0.75rem] font-black uppercase tracking-[0.2em] text-slate-400">Zoom</label>
                                                                    <input
                                                                        type="range"
                                                                        min="1"
                                                                        max="2"
                                                                        step="0.05"
                                                                        value={formData.personal.profilePhotoMeta?.crop?.zoom || 1}
                                                                        onChange={(e) => updatePersonal('profilePhotoMeta', {
                                                                            ...formData.personal.profilePhotoMeta,
                                                                            crop: {
                                                                                ...(formData.personal.profilePhotoMeta?.crop || {}),
                                                                                zoom: Number(e.target.value),
                                                                            },
                                                                        })}
                                                                        className="w-full accent-slate-900"
                                                                    />
                                                                </div>
                                                                <div className="space-y-2">
                                                                    <label className="text-[0.75rem] font-black uppercase tracking-[0.2em] text-slate-400">Horizontal</label>
                                                                    <input
                                                                        type="range"
                                                                        min="0"
                                                                        max="100"
                                                                        step="1"
                                                                        value={formData.personal.profilePhotoMeta?.crop?.x || 50}
                                                                        onChange={(e) => updatePersonal('profilePhotoMeta', {
                                                                            ...formData.personal.profilePhotoMeta,
                                                                            crop: {
                                                                                ...(formData.personal.profilePhotoMeta?.crop || {}),
                                                                                x: Number(e.target.value),
                                                                            },
                                                                        })}
                                                                        className="w-full accent-slate-900"
                                                                    />
                                                                </div>
                                                                <div className="space-y-2">
                                                                    <label className="text-[0.75rem] font-black uppercase tracking-[0.2em] text-slate-400">Vertical</label>
                                                                    <input
                                                                        type="range"
                                                                        min="0"
                                                                        max="100"
                                                                        step="1"
                                                                        value={formData.personal.profilePhotoMeta?.crop?.y || 50}
                                                                        onChange={(e) => updatePersonal('profilePhotoMeta', {
                                                                            ...formData.personal.profilePhotoMeta,
                                                                            crop: {
                                                                                ...(formData.personal.profilePhotoMeta?.crop || {}),
                                                                                y: Number(e.target.value),
                                                                            },
                                                                        })}
                                                                        className="w-full accent-slate-900"
                                                                    />
                                                                </div>
                                                            </div>
                                                            <div className="flex flex-wrap gap-3">
                                                                <button onClick={() => updateBuilderSetting('photoShape', 'square')} className={`px-4 py-3 rounded-2xl border text-xs font-black uppercase tracking-[0.16em] ${builderSettings.photoShape === 'square' ? 'border-slate-900 text-slate-900' : 'border-slate-200 text-slate-500'}`}>Square</button>
                                                                <button onClick={() => updateBuilderSetting('photoShape', 'round')} className={`px-4 py-3 rounded-2xl border text-xs font-black uppercase tracking-[0.16em] ${builderSettings.photoShape === 'round' ? 'border-slate-900 text-slate-900' : 'border-slate-200 text-slate-500'}`}>Round</button>
                                                                <button onClick={applyProfilePhotoEditor} className="px-4 py-3 rounded-2xl bg-slate-900 text-white text-xs font-black uppercase tracking-[0.16em]">Apply Crop</button>
                                                                <button onClick={removeProfilePhoto} className="px-4 py-3 rounded-2xl border border-rose-100 text-rose-500 text-xs font-black uppercase tracking-[0.16em]">Remove</button>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
>>>>>>> Stashed changes
                                    </div>
                                )}

                                {activeSection === 'experience' && (
                                    <div className="space-y-8">
                                        {formData.experience.map((exp, i) => (
                                            <div key={exp.id} className="p-8 bg-slate-50/50 rounded-[40px] border border-slate-100 relative group/card hover:bg-white hover:border-teal-100 hover:shadow-xl hover:shadow-teal-500/5 transition-all duration-500">
                                                <button
                                                    onClick={() => duplicateArrayItem('experience', exp.id)}
                                                    className="absolute top-6 right-20 w-10 h-10 bg-white text-slate-400 rounded-2xl shadow-lg border border-slate-100 opacity-0 group-hover/card:opacity-100 transition-all hover:bg-slate-900 hover:text-white flex items-center justify-center transform hover:scale-110 active:scale-90"
                                                >
                                                    <span className="material-symbols-outlined text-[20px]">content_copy</span>
                                                </button>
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
                                                            ref={setFieldRef(`experience.${i}.title`)}
                                                            value={exp.title}
                                                            onChange={(e) => updateArrayField('experience', exp.id, 'title', e.target.value)}
<<<<<<< Updated upstream
                                                            className="w-full bg-white border-2 border-transparent rounded-2xl p-4 text-sm font-black text-slate-900 shadow-sm focus:border-teal-500/20 outline-none transition-all uppercase"
=======
                                                            className={getFieldClass(`experience.${i}.title`, 'w-full bg-white border-2 border-transparent rounded-2xl p-4 text-[1rem] font-black text-slate-900 shadow-sm focus:border-teal-500/20 outline-none transition-all uppercase')}
>>>>>>> Stashed changes
                                                        />
                                                        {renderFieldError(`experience.${i}.title`)}
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Organization</label>
                                                        <input
                                                            ref={setFieldRef(`experience.${i}.company`)}
                                                            value={exp.company}
                                                            onChange={(e) => updateArrayField('experience', exp.id, 'company', e.target.value)}
<<<<<<< Updated upstream
                                                            className="w-full bg-white border-2 border-transparent rounded-2xl p-4 text-sm font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all uppercase"
=======
                                                            className={getFieldClass(`experience.${i}.company`, 'w-full bg-white border-2 border-transparent rounded-2xl p-4 text-[1rem] font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all uppercase')}
>>>>>>> Stashed changes
                                                        />
                                                        {renderFieldError(`experience.${i}.company`)}
                                                    </div>
                                                    <div className="space-y-2">
<<<<<<< Updated upstream
                                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Temporal Range</label>
=======
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1">Start Date</label>
>>>>>>> Stashed changes
                                                        <input
                                                            ref={setFieldRef(`experience.${i}.startDate`)}
                                                            value={exp.startDate}
                                                            onChange={(e) => updateArrayField('experience', exp.id, 'startDate', e.target.value)}
<<<<<<< Updated upstream
                                                            className="w-full bg-white border-2 border-transparent rounded-2xl p-4 text-sm font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all"
                                                            placeholder="JAN 2022 - PRESENT"
=======
                                                            className={getFieldClass(`experience.${i}.startDate`, 'w-full bg-white border-2 border-transparent rounded-2xl p-4 text-[1rem] font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all')}
                                                            placeholder="2024-03 or March 2024"
>>>>>>> Stashed changes
                                                        />
                                                        {renderFieldError(`experience.${i}.startDate`)}
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1">End Date</label>
                                                        <input
                                                            ref={setFieldRef(`experience.${i}.endDate`)}
                                                            value={exp.endDate}
                                                            onChange={(e) => updateArrayField('experience', exp.id, 'endDate', e.target.value)}
                                                            disabled={Boolean(exp.currentlyWorking)}
                                                            className={getFieldClass(`experience.${i}.endDate`, 'w-full bg-white border-2 border-transparent rounded-2xl p-4 text-[1rem] font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all disabled:bg-slate-100 disabled:text-slate-400')}
                                                            placeholder="Present or 2025-01"
                                                        />
                                                        {renderFieldError(`experience.${i}.endDate`)}
                                                    </div>
                                                    <div className="col-span-2">
                                                        <label className="inline-flex items-center gap-3 rounded-2xl bg-white px-4 py-3 border border-slate-100 text-sm font-black uppercase tracking-[0.16em] text-slate-600">
                                                            <input
                                                                type="checkbox"
                                                                checked={Boolean(exp.currentlyWorking)}
                                                                onChange={(e) => updateArrayField('experience', exp.id, 'currentlyWorking', e.target.checked)}
                                                            />
                                                            Currently Working Here
                                                        </label>
                                                    </div>
                                                    <div className="col-span-2 space-y-2">
                                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Key Responsibilities / Impacts</label>
                                                        <textarea
                                                            ref={setFieldRef(`experience.${i}.description`)}
                                                            value={exp.description}
                                                            onChange={(e) => updateArrayField('experience', exp.id, 'description', e.target.value)}
                                                            rows="4"
<<<<<<< Updated upstream
                                                            className="w-full bg-white border-2 border-transparent rounded-2xl p-5 text-sm font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all resize-none uppercase leading-relaxed"
=======
                                                            className={getFieldClass(`experience.${i}.description`, 'w-full bg-white border-2 border-transparent rounded-2xl p-5 text-[1rem] font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all resize-none leading-relaxed')}
>>>>>>> Stashed changes
                                                            placeholder="• OPTIMIZED LEGACY SYSTEMS RESULTING IN 40% THROUGHPUT GAIN..."
                                                        />
                                                        <div className="flex flex-wrap items-center justify-between gap-3">
                                                            {renderFieldError(`experience.${i}.description`)}
                                                            <p className="text-[0.75rem] font-bold text-slate-400">{exp.description.length}/500 recommended</p>
                                                        </div>
                                                        <div className="flex flex-wrap gap-2">
                                                            {TEXT_HELPERS.actionVerbs.map((verb) => (
                                                                <button key={verb} onClick={() => insertArrayText('experience', exp.id, 'description', `${verb} key deliverables and improved measurable outcomes.`)} className="px-3 py-2 rounded-2xl bg-white border border-slate-200 text-[0.72rem] font-black uppercase tracking-wide text-slate-500 hover:text-teal-600 hover:border-teal-200">
                                                                    {verb}
                                                                </button>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                        <button
<<<<<<< Updated upstream
                                            onClick={() => addArrayItem('experience', { title: '', company: '', startDate: '', endDate: '', description: '' })}
                                            className="w-full py-6 border-4 border-dashed border-slate-50 rounded-[40px] text-slate-300 hover:text-teal-600 hover:border-teal-100 hover:bg-teal-50/20 transition-all font-black text-xs uppercase tracking-[0.3em] flex items-center justify-center gap-4 group"
=======
                                            onClick={() => addArrayItem('experience', ARRAY_ITEM_TEMPLATES.experience())}
                                            className="w-full py-6 border-4 border-dashed border-slate-50 rounded-[40px] text-slate-300 hover:text-[#14B8A6] hover:border-teal-100 hover:bg-teal-50/20 transition-all font-bold text-[1rem] uppercase tracking-widest flex items-center justify-center gap-4 group"
>>>>>>> Stashed changes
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
                                                        ref={setFieldRef('skills.technical')}
                                                        value={formData.skills.technical}
                                                        onChange={(e) => updateSkills('technical', e.target.value)}
                                                        rows="4"
<<<<<<< Updated upstream
                                                        className="w-full bg-white/5 border-2 border-white/10 rounded-3xl p-6 text-sm font-bold text-white outline-none focus:border-teal-500/40 focus:bg-white/10 transition-all resize-none placeholder:text-slate-700 uppercase"
                                                        placeholder="REACT.JS, NODE.JS, PYTHON, AWS, NEURAL SYNAPSE OPTIMIZATION..."
=======
                                                        className={getFieldClass('skills.technical', 'w-full bg-white/5 border-2 border-white/10 rounded-3xl p-6 text-[1rem] font-bold text-white outline-none focus:border-teal-500/40 focus:bg-white/10 transition-all resize-none placeholder:text-slate-700', 'border-rose-400 ring-4 ring-rose-500/20')}
                                                        placeholder="React - Advanced, Node.js - Intermediate, MongoDB - Intermediate"
>>>>>>> Stashed changes
                                                    />
                                                    {renderFieldError('skills.technical')}
                                                    <div className="flex flex-wrap gap-2">
                                                        {SKILL_LEVEL_SUGGESTIONS.map((entry) => (
                                                            <button key={entry} onClick={() => appendSkillsValue('technical', entry)} className="px-3 py-2 rounded-2xl bg-white/10 border border-white/10 text-[0.72rem] font-black uppercase tracking-wide text-white/80 hover:bg-white/15">
                                                                {entry}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div className="space-y-3">
                                                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] ml-2">Soft-Node Governance</label>
                                                    <textarea
                                                        ref={setFieldRef('skills.soft')}
                                                        value={formData.skills.soft}
                                                        onChange={(e) => updateSkills('soft', e.target.value)}
                                                        rows="4"
<<<<<<< Updated upstream
                                                        className="w-full bg-white/5 border-2 border-white/10 rounded-3xl p-6 text-sm font-bold text-white outline-none focus:border-teal-500/40 focus:bg-white/10 transition-all resize-none placeholder:text-slate-700 uppercase"
                                                        placeholder="STRATEGIC LEADERSHIP, CONFLICT RESOLUTION, SYSTEM ARCHITECTURE..."
=======
                                                        className={getFieldClass('skills.soft', 'w-full bg-white/5 border-2 border-white/10 rounded-3xl p-6 text-[1rem] font-bold text-white outline-none focus:border-teal-500/40 focus:bg-white/10 transition-all resize-none placeholder:text-slate-700', 'border-rose-400 ring-4 ring-rose-500/20')}
                                                        placeholder="Communication - Good, Teamwork - Good, Problem Solving - Strong"
>>>>>>> Stashed changes
                                                    />
                                                    {renderFieldError('skills.soft')}
                                                    <div className="flex flex-wrap gap-2">
                                                        {TEXT_HELPERS.actionVerbs.slice(0, 3).map((verb) => (
                                                            <button key={verb} onClick={() => appendSkillsValue('soft', `${verb} - Strong`)} className="px-3 py-2 rounded-2xl bg-white/10 border border-white/10 text-[0.72rem] font-black uppercase tracking-wide text-white/80 hover:bg-white/15">
                                                                {verb}
                                                            </button>
                                                        ))}
                                                    </div>
                                                </div>
                                                <div className="space-y-3">
                                                    <label className="text-[1rem] font-black text-slate-500 uppercase tracking-[0.3em] ml-2">Languages</label>
                                                    <textarea
                                                        ref={setFieldRef('skills.languages')}
                                                        value={formData.skills.languages}
                                                        onChange={(e) => updateSkills('languages', e.target.value)}
                                                        rows="3"
                                                        className={getFieldClass('skills.languages', 'w-full bg-white/5 border-2 border-white/10 rounded-3xl p-6 text-[1rem] font-bold text-white outline-none focus:border-teal-500/40 focus:bg-white/10 transition-all resize-none placeholder:text-slate-700', 'border-rose-400 ring-4 ring-rose-500/20')}
                                                        placeholder="English - Professional, Sinhala - Native, Tamil - Intermediate"
                                                    />
                                                    {renderFieldError('skills.languages')}
                                                    <p className="text-[0.75rem] font-bold text-slate-400 ml-2">
                                                        Suggested Sri Lankan languages: {SRI_LANKAN_LANGUAGE_PRESETS.join(', ')}
                                                    </p>
                                                    <div className="flex flex-wrap gap-2">
                                                        {LANGUAGE_LEVEL_SUGGESTIONS.map((entry) => (
                                                            <button key={entry} onClick={() => appendSkillsValue('languages', entry)} className="px-3 py-2 rounded-2xl bg-white/10 border border-white/10 text-[0.72rem] font-black uppercase tracking-wide text-white/80 hover:bg-white/15">
                                                                {entry}
                                                            </button>
                                                        ))}
                                                    </div>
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

<<<<<<< Updated upstream
=======
                                {activeSection === 'projects' && (
                                    <div className="space-y-8">
                                        {formData.projects.map((proj, i) => (
                                            <div key={proj.id} className="p-8 bg-slate-50/50 rounded-[40px] border border-slate-100 relative group/card hover:bg-white hover:border-teal-100 transition-all">
                                                <button
                                                    onClick={() => duplicateArrayItem('projects', proj.id)}
                                                    className="absolute top-6 right-20 w-10 h-10 bg-white text-slate-400 rounded-2xl shadow-lg border border-slate-100 opacity-0 group-hover/card:opacity-100 transition-all hover:bg-slate-900 hover:text-white flex items-center justify-center"
                                                >
                                                    <span className="material-symbols-outlined text-[20px]">content_copy</span>
                                                </button>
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
                                                            ref={setFieldRef(`projects.${i}.title`)}
                                                            value={proj.title}
                                                            onChange={(e) => updateArrayField('projects', proj.id, 'title', e.target.value)}
                                                            className={getFieldClass(`projects.${i}.title`, 'w-full bg-white border-2 border-transparent rounded-2xl p-4 text-[1rem] font-black text-slate-900 shadow-sm focus:border-teal-500/20 outline-none transition-all uppercase')}
                                                            placeholder="Hotel Booking Management System"
                                                        />
                                                        {renderFieldError(`projects.${i}.title`)}
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1">Role / Position</label>
                                                        <input
                                                            ref={setFieldRef(`projects.${i}.role`)}
                                                            value={proj.role}
                                                            onChange={(e) => updateArrayField('projects', proj.id, 'role', e.target.value)}
                                                            className={getFieldClass(`projects.${i}.role`, 'w-full bg-white border-2 border-transparent rounded-2xl p-4 text-[1rem] font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all uppercase')}
                                                            placeholder="Frontend Developer"
                                                        />
                                                        {renderFieldError(`projects.${i}.role`)}
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1">Organization / Context</label>
                                                        <input
                                                            ref={setFieldRef(`projects.${i}.organization`)}
                                                            value={proj.organization}
                                                            onChange={(e) => updateArrayField('projects', proj.id, 'organization', e.target.value)}
                                                            className="w-full bg-white border-2 border-transparent rounded-2xl p-4 text-[1rem] font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all uppercase"
                                                            placeholder="NSBM / Personal Project"
                                                        />
                                                        {renderFieldError(`projects.${i}.organization`)}
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1 text-teal-600/60">Start Interval</label>
                                                        <input
                                                            ref={setFieldRef(`projects.${i}.startDate`)}
                                                            value={proj.startDate}
                                                            onChange={(e) => updateArrayField('projects', proj.id, 'startDate', e.target.value)}
                                                            className={getFieldClass(`projects.${i}.startDate`, 'w-full bg-white border-2 border-transparent rounded-2xl p-4 text-[1rem] font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all')}
                                                            placeholder="2024-03 or March 2024"
                                                        />
                                                        {renderFieldError(`projects.${i}.startDate`)}
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1 text-teal-600/60">End Interval</label>
                                                        <input
                                                            ref={setFieldRef(`projects.${i}.endDate`)}
                                                            value={proj.endDate}
                                                            onChange={(e) => updateArrayField('projects', proj.id, 'endDate', e.target.value)}
                                                            disabled={proj.currentlyWorking}
                                                            className={getFieldClass(`projects.${i}.endDate`, `w-full bg-white border-2 border-transparent rounded-2xl p-4 text-[1rem] font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all ${proj.currentlyWorking ? 'opacity-40 grayscale' : ''}`)}
                                                            placeholder={proj.currentlyWorking ? 'Disabled while current project is active' : '2024-08 or August 2024'}
                                                        />
                                                        {renderFieldError(`projects.${i}.endDate`)}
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
                                                            ref={setFieldRef(`projects.${i}.summary`)}
                                                            value={proj.summary}
                                                            onChange={(e) => updateArrayField('projects', proj.id, 'summary', e.target.value)}
                                                            rows="3"
                                                            className={getFieldClass(`projects.${i}.summary`, 'w-full bg-white border-2 border-transparent rounded-2xl p-5 text-[1rem] font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all resize-none')}
                                                            placeholder="Summarize the project scope, objective, and key value delivered."
                                                        />
                                                        <div className="flex flex-wrap items-center justify-between gap-3">
                                                            {renderFieldError(`projects.${i}.summary`)}
                                                            <p className="text-[0.75rem] font-bold text-slate-400">{proj.summary.length}/300 recommended</p>
                                                        </div>
                                                        <div className="flex flex-wrap gap-2">
                                                            {TEXT_HELPERS.projectExamples.map((example, index) => (
                                                                <button key={index} onClick={() => updateArrayField('projects', proj.id, 'summary', example)} className="px-3 py-2 rounded-2xl bg-white border border-slate-200 text-[0.72rem] font-black uppercase tracking-wide text-slate-500 hover:text-teal-600 hover:border-teal-200">
                                                                    Example {index + 1}
                                                                </button>
                                                            ))}
                                                        </div>
                                                    </div>
                                                    <div className="col-span-2 space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1 text-teal-600/60">Tech Stack (Tags)</label>
                                                        <input
                                                            ref={setFieldRef(`projects.${i}.technologies`)}
                                                            value={proj.technologies}
                                                            onChange={(e) => updateArrayField('projects', proj.id, 'technologies', e.target.value)}
                                                            className={getFieldClass(`projects.${i}.technologies`, 'w-full bg-white border-2 border-transparent rounded-2xl p-4 text-[1rem] font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all')}
                                                            placeholder="React, Node.js, MongoDB"
                                                        />
                                                        {renderFieldError(`projects.${i}.technologies`)}
                                                    </div>
                                                    <div className="col-span-2 space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1">Key Responsibilities</label>
                                                        <textarea
                                                            ref={setFieldRef(`projects.${i}.responsibilities`)}
                                                            value={proj.responsibilities}
                                                            onChange={(e) => updateArrayField('projects', proj.id, 'responsibilities', e.target.value)}
                                                            rows="2"
                                                            className="w-full bg-white border-2 border-transparent rounded-2xl p-5 text-[1rem] font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all resize-none uppercase"
                                                            placeholder="DESIGNED UI, DEVELOPED BOOKING FLOW, INTEGRATED APIS..."
                                                        />
                                                        <div className="flex flex-wrap gap-2">
                                                            {TEXT_HELPERS.actionVerbs.map((verb) => (
                                                                <button key={verb} onClick={() => insertArrayText('projects', proj.id, 'responsibilities', `${verb} the project workflow and improved delivery quality.`)} className="px-3 py-2 rounded-2xl bg-white border border-slate-200 text-[0.72rem] font-black uppercase tracking-wide text-slate-500 hover:text-teal-600 hover:border-teal-200">
                                                                    {verb}
                                                                </button>
                                                            ))}
                                                        </div>
                                                    </div>
                                                    <div className="col-span-2 space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1">Achievements / Results</label>
                                                        <textarea
                                                            ref={setFieldRef(`projects.${i}.achievements`)}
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
                                                            ref={setFieldRef(`projects.${i}.projectLink`)}
                                                            value={proj.projectLink}
                                                            onChange={(e) => updateArrayField('projects', proj.id, 'projectLink', e.target.value)}
                                                            className={getFieldClass(`projects.${i}.projectLink`, 'w-full bg-white border-2 border-transparent rounded-2xl p-4 text-[1rem] font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all')}
                                                            placeholder="https://myproject.com"
                                                        />
                                                        {renderFieldError(`projects.${i}.projectLink`)}
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1">Source Repository</label>
                                                        <input
                                                            type="url"
                                                            ref={setFieldRef(`projects.${i}.githubLink`)}
                                                            value={proj.githubLink}
                                                            onChange={(e) => updateArrayField('projects', proj.id, 'githubLink', e.target.value)}
                                                            className={getFieldClass(`projects.${i}.githubLink`, 'w-full bg-white border-2 border-transparent rounded-2xl p-4 text-[1rem] font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all')}
                                                            placeholder="https://github.com/user/repo"
                                                        />
                                                        {renderFieldError(`projects.${i}.githubLink`)}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                        <button
                                            onClick={() => addArrayItem('projects', ARRAY_ITEM_TEMPLATES.projects())}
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
                                                    onClick={() => duplicateArrayItem('certifications', cert.id)}
                                                    className="absolute top-6 right-20 w-10 h-10 bg-white text-slate-400 rounded-2xl shadow-lg border border-slate-100 opacity-0 group-hover/card:opacity-100 transition-all hover:bg-slate-900 hover:text-white flex items-center justify-center focus:outline-none"
                                                >
                                                    <span className="material-symbols-outlined text-[20px]">content_copy</span>
                                                </button>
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
                                                            ref={setFieldRef(`certifications.${i}.title`)}
                                                            value={cert.title}
                                                            onChange={(e) => updateArrayField('certifications', cert.id, 'title', e.target.value)}
                                                            className={getFieldClass(`certifications.${i}.title`, 'w-full bg-white border-2 border-transparent rounded-2xl p-4 text-[1rem] font-black text-slate-900 shadow-sm focus:border-teal-500/20 outline-none transition-all uppercase')}
                                                            placeholder="Playwright Test Automation"
                                                        />
                                                        {renderFieldError(`certifications.${i}.title`)}
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1">Issuing Authority</label>
                                                        <input
                                                            ref={setFieldRef(`certifications.${i}.organization`)}
                                                            value={cert.organization}
                                                            onChange={(e) => updateArrayField('certifications', cert.id, 'organization', e.target.value)}
                                                            className={getFieldClass(`certifications.${i}.organization`, 'w-full bg-white border-2 border-transparent rounded-2xl p-4 text-[1rem] font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all uppercase')}
                                                            placeholder="Udemy"
                                                        />
                                                        {renderFieldError(`certifications.${i}.organization`)}
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1">Credential ID</label>
                                                        <input
                                                            ref={setFieldRef(`certifications.${i}.credentialId`)}
                                                            value={cert.credentialId}
                                                            onChange={(e) => updateArrayField('certifications', cert.id, 'credentialId', e.target.value)}
                                                            className="w-full bg-white border-2 border-transparent rounded-2xl p-4 text-[1rem] font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all"
                                                            placeholder="PLW-2025-1234"
                                                        />
                                                        {renderFieldError(`certifications.${i}.credentialId`)}
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1">Issue Temporal</label>
                                                        <input
                                                            ref={setFieldRef(`certifications.${i}.issueDate`)}
                                                            value={cert.issueDate}
                                                            onChange={(e) => updateArrayField('certifications', cert.id, 'issueDate', e.target.value)}
                                                            className={getFieldClass(`certifications.${i}.issueDate`, 'w-full bg-white border-2 border-transparent rounded-2xl p-4 text-[1rem] font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all')}
                                                            placeholder="2025-03 or March 2025"
                                                        />
                                                        {renderFieldError(`certifications.${i}.issueDate`)}
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1">Expiry Temporal</label>
                                                        <input
                                                            ref={setFieldRef(`certifications.${i}.expiryDate`)}
                                                            value={cert.expiryDate}
                                                            onChange={(e) => updateArrayField('certifications', cert.id, 'expiryDate', e.target.value)}
                                                            className={getFieldClass(`certifications.${i}.expiryDate`, 'w-full bg-white border-2 border-transparent rounded-2xl p-4 text-[1rem] font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all')}
                                                            placeholder="OPTIONAL"
                                                        />
                                                        {renderFieldError(`certifications.${i}.expiryDate`)}
                                                    </div>
                                                    <div className="col-span-2 space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1">Verification URL</label>
                                                        <input
                                                            type="url"
                                                            ref={setFieldRef(`certifications.${i}.url`)}
                                                            value={cert.url}
                                                            onChange={(e) => updateArrayField('certifications', cert.id, 'url', e.target.value)}
                                                            className={getFieldClass(`certifications.${i}.url`, 'w-full bg-white border-2 border-transparent rounded-2xl p-4 text-[1rem] font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all')}
                                                            placeholder="https://..."
                                                        />
                                                        {renderFieldError(`certifications.${i}.url`)}
                                                    </div>
                                                    <div className="col-span-2 space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1">Description / Curriculum</label>
                                                        <textarea
                                                            ref={setFieldRef(`certifications.${i}.description`)}
                                                            value={cert.description}
                                                            onChange={(e) => updateArrayField('certifications', cert.id, 'description', e.target.value)}
                                                            rows="3"
                                                            className="w-full bg-white border-2 border-transparent rounded-2xl p-5 text-[1rem] font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all resize-none uppercase"
                                                            placeholder="COMPLETED TRAINING ON END-TO-END TESTING WITH PLAYWRIGHT..."
                                                        />
                                                        {renderFieldError(`certifications.${i}.description`)}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                        <button
                                            onClick={() => addArrayItem('certifications', ARRAY_ITEM_TEMPLATES.certifications())}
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
                                                    onClick={() => duplicateArrayItem('achievements', award.id)}
                                                    className="absolute top-6 right-20 w-10 h-10 bg-white text-slate-400 rounded-2xl shadow-lg border border-slate-100 opacity-0 group-hover/card:opacity-100 transition-all hover:bg-slate-900 hover:text-white flex items-center justify-center focus:outline-none"
                                                >
                                                    <span className="material-symbols-outlined text-[20px]">content_copy</span>
                                                </button>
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
                                                            ref={setFieldRef(`achievements.${i}.title`)}
                                                            value={award.title}
                                                            onChange={(e) => updateArrayField('achievements', award.id, 'title', e.target.value)}
                                                            className={getFieldClass(`achievements.${i}.title`, 'w-full bg-white border-2 border-transparent rounded-2xl p-4 text-[1rem] font-black text-slate-900 shadow-sm focus:border-teal-500/20 outline-none transition-all uppercase')}
                                                            placeholder="Best Final Year Project"
                                                        />
                                                        {renderFieldError(`achievements.${i}.title`)}
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1">Awarding Organization</label>
                                                        <input
                                                            ref={setFieldRef(`achievements.${i}.organization`)}
                                                            value={award.organization}
                                                            onChange={(e) => updateArrayField('achievements', award.id, 'organization', e.target.value)}
                                                            className="w-full bg-white border-2 border-transparent rounded-2xl p-4 text-[1rem] font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all uppercase"
                                                            placeholder="SLIIT"
                                                        />
                                                        {renderFieldError(`achievements.${i}.organization`)}
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1">Date Received</label>
                                                        <input
                                                            ref={setFieldRef(`achievements.${i}.date`)}
                                                            value={award.date}
                                                            onChange={(e) => updateArrayField('achievements', award.id, 'date', e.target.value)}
                                                            className={getFieldClass(`achievements.${i}.date`, 'w-full bg-white border-2 border-transparent rounded-2xl p-4 text-[1rem] font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all')}
                                                            placeholder="2025-08 or August 2025"
                                                        />
                                                        {renderFieldError(`achievements.${i}.date`)}
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1">Category</label>
                                                        <select
                                                            ref={setFieldRef(`achievements.${i}.category`)}
                                                            value={award.category}
                                                            onChange={(e) => updateArrayField('achievements', award.id, 'category', e.target.value)}
                                                            className={getFieldClass(`achievements.${i}.category`, 'w-full bg-white border-2 border-transparent rounded-2xl p-4 text-[1rem] font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all appearance-none uppercase')}
                                                        >
                                                            <option value="">SELECT CATEGORY</option>
                                                            <option value="Academic">ACADEMIC</option>
                                                            <option value="Professional">PROFESSIONAL</option>
                                                            <option value="Social">SOCIAL</option>
                                                            <option value="Other">OTHER</option>
                                                        </select>
                                                        {renderFieldError(`achievements.${i}.category`)}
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
                                                            ref={setFieldRef(`achievements.${i}.description`)}
                                                            value={award.description}
                                                            onChange={(e) => updateArrayField('achievements', award.id, 'description', e.target.value)}
                                                            rows="2"
                                                            className={getFieldClass(`achievements.${i}.description`, 'w-full bg-white border-2 border-transparent rounded-2xl p-5 text-[1rem] font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all resize-none')}
                                                            placeholder="Explain what you achieved and why it was awarded."
                                                        />
                                                        <div className="flex flex-wrap items-center justify-between gap-3">
                                                            {renderFieldError(`achievements.${i}.description`)}
                                                            <p className="text-[0.75rem] font-bold text-slate-400">{award.description.length}/300 recommended</p>
                                                        </div>
                                                    </div>
                                                    <div className="col-span-2 space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1">Achievement / Result</label>
                                                        <textarea
                                                            ref={setFieldRef(`achievements.${i}.result`)}
                                                            value={award.result}
                                                            onChange={(e) => updateArrayField('achievements', award.id, 'result', e.target.value)}
                                                            rows="2"
                                                            className="w-full bg-white border-2 border-transparent rounded-2xl p-5 text-[1rem] font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all resize-none uppercase font-black"
                                                            placeholder="SELECTED AS TOP PROJECT AMONG 50+ STUDENT SUBMISSIONS..."
                                                        />
                                                        {renderFieldError(`achievements.${i}.result`)}
                                                    </div>
                                                    <div className="col-span-2 space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1">Reference Link</label>
                                                        <input
                                                            type="url"
                                                            ref={setFieldRef(`achievements.${i}.link`)}
                                                            value={award.link}
                                                            onChange={(e) => updateArrayField('achievements', award.id, 'link', e.target.value)}
                                                            className={getFieldClass(`achievements.${i}.link`, 'w-full bg-white border-2 border-transparent rounded-2xl p-4 text-[1rem] font-bold text-slate-700 shadow-sm focus:border-teal-500/20 outline-none transition-all')}
                                                            placeholder="https://..."
                                                        />
                                                        {renderFieldError(`achievements.${i}.link`)}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                        <button
                                            onClick={() => addArrayItem('achievements', ARRAY_ITEM_TEMPLATES.achievements())}
                                            className="w-full py-6 border-4 border-dashed border-slate-50 rounded-[40px] text-slate-300 hover:text-[#14B8A6] hover:border-teal-100 hover:bg-teal-50/20 transition-all font-bold text-[1rem] uppercase tracking-widest flex items-center justify-center gap-4 group"
                                        >
                                            <span className="material-symbols-outlined text-[24px] group-hover:rotate-180 transition-transform duration-500">emoji_events</span>
                                            Log New Achievement Node
                                        </button>
                                    </div>
                                )}

>>>>>>> Stashed changes
                                {activeSection === 'education' && (
                                    <div className="space-y-8">
                                        {formData.education.map((edu, i) => (
                                            <div key={edu.id} className="p-8 bg-white rounded-[40px] border border-slate-100 shadow-sm relative group/card hover:border-teal-100 transition-all">
                                                <button
                                                    onClick={() => duplicateArrayItem('education', edu.id)}
                                                    className="absolute top-6 right-20 w-10 h-10 bg-white text-slate-400 rounded-2xl shadow-lg border border-slate-100 opacity-0 group-hover/card:opacity-100 transition-all hover:bg-slate-900 hover:text-white flex items-center justify-center"
                                                >
                                                    <span className="material-symbols-outlined text-[20px]">content_copy</span>
                                                </button>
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
                                                            ref={setFieldRef(`education.${i}.degree`)}
                                                            value={edu.degree}
                                                            onChange={(e) => updateArrayField('education', edu.id, 'degree', e.target.value)}
<<<<<<< Updated upstream
                                                            className="w-full bg-slate-50 border-none rounded-2xl p-4 text-sm font-black text-slate-800 uppercase"
                                                            placeholder="B.SC IN COMPUTER SCIENCE"
=======
                                                            className={getFieldClass(`education.${i}.degree`, 'w-full bg-slate-50 border-2 border-transparent rounded-2xl p-4 text-[1rem] font-black text-slate-800 uppercase focus:border-teal-500/20 outline-none')}
                                                            placeholder="B.Sc in Computer Science"
>>>>>>> Stashed changes
                                                        />
                                                        {renderFieldError(`education.${i}.degree`)}
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">University / Institute</label>
                                                        <input
                                                            ref={setFieldRef(`education.${i}.school`)}
                                                            value={edu.school}
                                                            onChange={(e) => updateArrayField('education', edu.id, 'school', e.target.value)}
<<<<<<< Updated upstream
                                                            className="w-full bg-slate-50 border-none rounded-2xl p-4 text-sm font-bold text-slate-700 uppercase"
                                                            placeholder="THE TECH ACADEMY"
=======
                                                            className={getFieldClass(`education.${i}.school`, 'w-full bg-slate-50 border-2 border-transparent rounded-2xl p-4 text-[1rem] font-bold text-slate-700 uppercase focus:border-teal-500/20 outline-none')}
                                                            placeholder="University of Colombo"
>>>>>>> Stashed changes
                                                        />
                                                        {renderFieldError(`education.${i}.school`)}
                                                    </div>
                                                    <div className="space-y-2">
<<<<<<< Updated upstream
                                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Temporal Lock</label>
=======
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1">Start Year</label>
>>>>>>> Stashed changes
                                                        <input
                                                            ref={setFieldRef(`education.${i}.startYear`)}
                                                            value={edu.startYear}
                                                            onChange={(e) => updateArrayField('education', edu.id, 'startYear', e.target.value)}
<<<<<<< Updated upstream
                                                            className="w-full bg-slate-50 border-none rounded-2xl p-4 text-sm font-bold text-slate-700"
                                                            placeholder="2018 - 2022"
=======
                                                            className={getFieldClass(`education.${i}.startYear`, 'w-full bg-slate-50 border-2 border-transparent rounded-2xl p-4 text-[1rem] font-bold text-slate-700 focus:border-teal-500/20 outline-none')}
                                                            placeholder="2020"
>>>>>>> Stashed changes
                                                        />
                                                        {renderFieldError(`education.${i}.startYear`)}
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1">End Year</label>
                                                        <input
                                                            ref={setFieldRef(`education.${i}.endYear`)}
                                                            value={edu.endYear}
                                                            onChange={(e) => updateArrayField('education', edu.id, 'endYear', e.target.value)}
                                                            className={getFieldClass(`education.${i}.endYear`, 'w-full bg-slate-50 border-2 border-transparent rounded-2xl p-4 text-[1rem] font-bold text-slate-700 focus:border-teal-500/20 outline-none')}
                                                            placeholder="2024"
                                                        />
                                                        {renderFieldError(`education.${i}.endYear`)}
                                                    </div>
                                                    <div className="col-span-2 space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1">Description</label>
                                                        <textarea
                                                            ref={setFieldRef(`education.${i}.description`)}
                                                            value={edu.description}
                                                            onChange={(e) => updateArrayField('education', edu.id, 'description', e.target.value)}
                                                            rows="3"
                                                            className={getFieldClass(`education.${i}.description`, 'w-full bg-slate-50 border-2 border-transparent rounded-2xl p-5 text-[1rem] font-bold text-slate-700 focus:border-teal-500/20 outline-none resize-none')}
                                                            placeholder="Optional details such as honours, key modules, or GPA."
                                                        />
                                                        <div className="flex flex-wrap items-center justify-between gap-3">
                                                            {renderFieldError(`education.${i}.description`)}
                                                            <p className="text-[0.75rem] font-bold text-slate-400">{edu.description.length}/300 recommended</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                        <button
<<<<<<< Updated upstream
                                            onClick={() => addArrayItem('education', { degree: '', school: '', startYear: '', endYear: '', description: '' })}
                                            className="w-full py-6 bg-[#F8FAFC] border-2 border-slate-100 rounded-[32px] text-slate-400 hover:text-teal-600 hover:bg-white transition-all font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-3"
=======
                                            onClick={() => addArrayItem('education', ARRAY_ITEM_TEMPLATES.education())}
                                            className="w-full py-6 bg-[#F8FAFC] border-2 border-slate-100 rounded-[32px] text-slate-400 hover:text-[#14B8A6] hover:bg-white transition-all font-bold text-[1rem] uppercase tracking-widest flex items-center justify-center gap-3"
>>>>>>> Stashed changes
                                        >
                                            <span className="material-symbols-outlined">school</span>
                                            Link Education Node
                                        </button>
                                    </div>
                                )}

<<<<<<< Updated upstream
                                <div className="p-6 text-center text-[9px] font-black text-slate-300 uppercase tracking-[0.4em] pt-20">
=======
                                {activeSection === 'references' && (
                                    <div className="space-y-8">
                                        {formData.references.map((ref, i) => (
                                            <div key={ref.id} className="p-8 bg-white rounded-[40px] border border-slate-100 shadow-sm relative group/card hover:border-teal-100 transition-all">
                                                <button
                                                    onClick={() => duplicateArrayItem('references', ref.id)}
                                                    className="absolute top-6 right-20 w-10 h-10 bg-white text-slate-400 rounded-2xl shadow-lg border border-slate-100 opacity-0 group-hover/card:opacity-100 transition-all hover:bg-slate-900 hover:text-white flex items-center justify-center"
                                                >
                                                    <span className="material-symbols-outlined text-[20px]">content_copy</span>
                                                </button>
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
                                                            ref={setFieldRef(`references.${i}.name`)}
                                                            value={ref.name}
                                                            onChange={(e) => updateArrayField('references', ref.id, 'name', e.target.value)}
                                                            className={getFieldClass(`references.${i}.name`, 'w-full bg-slate-50 border-2 border-transparent rounded-2xl p-4 text-[1rem] font-black text-slate-800 uppercase focus:border-teal-500/20 outline-none')}
                                                            placeholder="Dr. Sarah Perera"
                                                        />
                                                        {renderFieldError(`references.${i}.name`)}
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1">Designation / Role</label>
                                                        <input
                                                            ref={setFieldRef(`references.${i}.position`)}
                                                            value={ref.position}
                                                            onChange={(e) => updateArrayField('references', ref.id, 'position', e.target.value)}
                                                            className={getFieldClass(`references.${i}.position`, 'w-full bg-slate-50 border-2 border-transparent rounded-2xl p-4 text-[1rem] font-bold text-slate-700 uppercase focus:border-teal-500/20 outline-none')}
                                                            placeholder="Senior Lecturer"
                                                        />
                                                        {renderFieldError(`references.${i}.position`)}
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1">Organization</label>
                                                        <input
                                                            ref={setFieldRef(`references.${i}.company`)}
                                                            value={ref.company}
                                                            onChange={(e) => updateArrayField('references', ref.id, 'company', e.target.value)}
                                                            className={getFieldClass(`references.${i}.company`, 'w-full bg-slate-50 border-2 border-transparent rounded-2xl p-4 text-[1rem] font-bold text-slate-700 uppercase focus:border-teal-500/20 outline-none')}
                                                            placeholder="University of Moratuwa"
                                                        />
                                                        {renderFieldError(`references.${i}.company`)}
                                                    </div>
                                                    <div className="space-y-2">
                                                        <label className="text-[0.875rem] font-black text-slate-400 uppercase tracking-widest ml-1">Contact Info (Mail/Phone)</label>
                                                        <input
                                                            ref={setFieldRef(`references.${i}.contact`)}
                                                            value={ref.contact}
                                                            onChange={(e) => updateArrayField('references', ref.id, 'contact', e.target.value)}
                                                            className={getFieldClass(`references.${i}.contact`, 'w-full bg-slate-50 border-2 border-transparent rounded-2xl p-4 text-[1rem] font-bold text-slate-700 focus:border-teal-500/20 outline-none')}
                                                            placeholder="0712345678 or sarah.perera@email.com"
                                                        />
                                                        {renderFieldError(`references.${i}.contact`)}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                        <button
                                            onClick={() => addArrayItem('references', ARRAY_ITEM_TEMPLATES.references())}
                                            className="w-full py-6 bg-[#F8FAFC] border-2 border-slate-100 rounded-[32px] text-slate-400 hover:text-[#14B8A6] hover:bg-white transition-all font-bold text-[1rem] uppercase tracking-widest flex items-center justify-center gap-3"
                                        >
                                            <span className="material-symbols-outlined">groups</span>
                                            Add New Reference
                                        </button>
                                    </div>
                                )}

                                <div className="p-6 text-center text-[0.8125rem] font-black text-slate-300 uppercase tracking-[0.4em] pt-20">
>>>>>>> Stashed changes
                                    End of {activeSection} configuration node
                                </div>
                            </motion.div>
                        </AnimatePresence>
                    </div>
                </div>

                {/* RIGHT: LIVE PREVIEW */}
                <div className="min-w-0 flex flex-col bg-slate-100/60 rounded-[48px] p-6 xl:p-8 2xl:p-10 relative overflow-hidden group shadow-inner xl:min-h-[calc(100vh-290px)]">
                    <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-teal-500/5 pointer-events-none"></div>

<<<<<<< Updated upstream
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
=======
                    {/* The Actual CV Sheet */}
                    <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col relative z-10">
                        <div className="px-4 pb-2 flex items-center justify-between gap-4 print:hidden">
                            <div>
                                <p className="text-[0.75rem] font-black uppercase tracking-[0.22em] text-slate-400">Live Preview</p>
                                <h3 className="text-lg font-black text-slate-900 mt-2">Preview your CV in real time</h3>
                            </div>
                            <div className="text-right">
                                <p className="text-sm font-bold text-slate-600">{builderSettings.selectedTemplate} template</p>
                                <p className="text-xs font-semibold text-slate-400">{builderSettings.pageSize.toUpperCase()} · {builderSettings.exportMode === 'onePage' ? 'One page' : 'Detailed'}</p>
                            </div>
                        </div>
                        {builderSettings.exportMode === 'onePage' && onePageGuidance.length > 0 && (
                            <div className="mx-6 mt-6 rounded-[28px] border border-amber-200 bg-amber-50 p-5 text-amber-900">
                                <p className="text-sm font-black uppercase tracking-[0.18em]">One-Page Guidance</p>
                                <ul className="mt-3 space-y-2 text-sm font-medium">
                                    {onePageGuidance.map((warning, index) => (
                                        <li key={index}>{warning}</li>
                                    ))}
                                </ul>
                            </div>
                        )}
                        <CVPreviewPanel formData={formData} settings={builderSettings} themeColor={themeColor} />
                        {false && (
>>>>>>> Stashed changes
                        <motion.div
                            layout
                            className="w-full max-w-[620px] min-h-[880px] bg-white shadow-[0_40px_80px_-20px_rgba(0,0,0,0.15)] rounded-sm p-14 relative overflow-hidden"
                            initial={{ opacity: 0, y: 40 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, type: 'spring' }}
                        >
                            <div className="absolute top-0 left-0 w-full h-[6px]" style={{ backgroundColor: themeColor }}></div>

<<<<<<< Updated upstream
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
=======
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
                                                    {formData.personal.linkedin.replace(/^https?:\/\/(www\.)?linkedin\.com\/in\//i, '')}
                                                </span>
                                            )}
                                            {formData.personal.website && (
                                                <span className="flex items-center gap-1.5">
                                                    <span className="material-symbols-outlined text-[14px]">language</span>
                                                    {formData.personal.website.replace(/^https?:\/\//i, '')}
                                                </span>
                                            )}
                                        </div>
>>>>>>> Stashed changes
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

<<<<<<< Updated upstream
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
=======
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
                                    {(formData.skills.technical || formData.skills.soft || formData.skills.languages) && (
                                        <section>
                                            <h3 className="text-[11px] font-black text-[#111827] uppercase tracking-widest mb-4 flex items-center gap-2">
                                                <div className="w-1.5 h-1.5 bg-teal-500 rounded-full"></div>
                                                Expertise
                                            </h3>
                                            <div className="flex flex-wrap gap-2">
                                                {[formData.skills.technical, formData.skills.soft, formData.skills.languages].filter(Boolean).join(',').split(',').map((skill, i) => skill.trim() && (
                                                    <span key={i} className="px-2 py-1 bg-white border border-slate-200 rounded-md text-[10px] font-bold text-[#1e293b]">
                                                        {skill.trim().toUpperCase()}
                                                    </span>
                                                ))}
>>>>>>> Stashed changes
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

<<<<<<< Updated upstream
                            <div className="absolute bottom-10 left-14 right-14 border-t border-slate-50 pt-6 flex justify-between items-center opacity-30">
                                <p className="text-[8px] font-black text-slate-300 uppercase tracking-[0.5em]">Nexus CV Engine v4.0</p>
                                <p className="text-[8px] font-black text-slate-300 uppercase tracking-[0.5em]">Identity No. {Math.floor(Math.random() * 900000 + 100000)}</p>
=======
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
                                                            <span className="text-[11px] font-bold text-[#94a3b8]">{exp.startDate}{exp.endDate ? ` - ${exp.endDate}` : ''}</span>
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
                                                    <div key={edu.id}>
                                                        <div className="flex justify-between items-start">
                                                            <div>
                                                                <h4 className="text-[13px] font-black text-[#111827]">{edu.school.toUpperCase()}</h4>
                                                                <p className="text-[11px] font-bold text-teal-600">{edu.degree.toUpperCase()}</p>
                                                            </div>
                                                            <span className="text-[11px] font-bold text-[#94a3b8]">{edu.startYear}{edu.endYear ? ` - ${edu.endYear}` : ''}</span>
                                                        </div>
                                                        {edu.description && <p className="text-[11px] text-[#475569] mt-2 font-medium">{edu.description}</p>}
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
                                                            <span className="text-[11px] font-bold text-[#94a3b8]">{proj.startDate}{proj.endDate ? ` - ${proj.endDate}` : proj.currentlyWorking ? ' - Present' : ''}</span>
                                                        </div>
                                                        <p className="text-[11px] font-black text-teal-600 mb-2 uppercase tracking-wide">
                                                            {proj.role}{proj.organization ? ` @ ${proj.organization}` : ''}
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
>>>>>>> Stashed changes
                            </div>
                        </motion.div>
                        )}
                    </div>
                </div>
            </div>

            <div className="mt-8 print:hidden">
                <div className="bg-white rounded-[40px] border border-slate-100 shadow-xl shadow-slate-200/40 overflow-hidden">
                    <button
                        onClick={() => setShowCustomizationPanel((prev) => !prev)}
                        className="w-full px-7 xl:px-8 py-6 bg-[#F8FAFC] border-b border-slate-100 flex items-center justify-between gap-4 text-left"
                    >
                        <div>
                            <p className="text-[0.75rem] font-black uppercase tracking-[0.24em] text-slate-400">Customization & Export</p>
                            <h3 className="text-xl font-black text-slate-900 mt-2">Builder settings, styling, visibility, order, and export controls</h3>
                            <p className="text-sm font-medium text-slate-500 mt-2">These controls are secondary to the main writing workflow, so they now live below the primary form + preview workspace.</p>
                        </div>
                        <span className="material-symbols-outlined text-[28px] text-slate-400">{showCustomizationPanel ? 'expand_less' : 'expand_more'}</span>
                    </button>

                    {showCustomizationPanel && (
                        <div className="p-7 xl:p-8 space-y-6 animate-in fade-in slide-in-from-top-2 duration-300">
                            <div className="grid gap-6 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
                                <div className="space-y-6">
                                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                                        <div className="space-y-2">
                                            <label className="text-[0.75rem] font-black uppercase tracking-[0.2em] text-slate-400">Template</label>
                                            <select value={builderSettings.selectedTemplate} onChange={(e) => updateBuilderSetting('selectedTemplate', e.target.value)} className="w-full bg-slate-50 rounded-2xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700 outline-none">
                                                {TEMPLATE_OPTIONS.map((option) => (
                                                    <option key={option.value} value={option.value}>{option.label}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[0.75rem] font-black uppercase tracking-[0.2em] text-slate-400">CV Mode</label>
                                            <select
                                                value={builderSettings.cvMode}
                                                onChange={(e) => {
                                                    const nextMode = e.target.value;
                                                    updateBuilderSetting('cvMode', nextMode);
                                                    updateBuilderSetting('sectionOrder', getModePreset(nextMode).sectionOrder);
                                                }}
                                                className="w-full bg-slate-50 rounded-2xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700 outline-none"
                                            >
                                                {CV_MODE_OPTIONS.map((option) => (
                                                    <option key={option.value} value={option.value}>{option.label}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[0.75rem] font-black uppercase tracking-[0.2em] text-slate-400">Export Filename</label>
                                            <input value={builderSettings.exportFileName} onChange={(e) => updateBuilderSetting('exportFileName', e.target.value)} className="w-full bg-slate-50 rounded-2xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700 outline-none" placeholder="Janushan_Internship_Resume" />
                                        </div>
                                    </div>

                                    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                                        <div className="space-y-2">
                                            <label className="text-[0.75rem] font-black uppercase tracking-[0.2em] text-slate-400">Font</label>
                                            <select value={builderSettings.fontFamily} onChange={(e) => updateBuilderSetting('fontFamily', e.target.value)} className="w-full bg-slate-50 rounded-2xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700 outline-none">
                                                {FONT_OPTIONS.map((option) => (
                                                    <option key={option.value} value={option.value}>{option.label}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[0.75rem] font-black uppercase tracking-[0.2em] text-slate-400">Heading Size</label>
                                            <input type="range" min="12" max="18" value={builderSettings.headingFontSize} onChange={(e) => updateBuilderSetting('headingFontSize', Number(e.target.value))} className="w-full accent-slate-900" />
                                            <p className="text-xs font-bold text-slate-400">{builderSettings.headingFontSize}px</p>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[0.75rem] font-black uppercase tracking-[0.2em] text-slate-400">Body Size</label>
                                            <input type="range" min="9" max="13" value={builderSettings.bodyFontSize} onChange={(e) => updateBuilderSetting('bodyFontSize', Number(e.target.value))} className="w-full accent-slate-900" />
                                            <p className="text-xs font-bold text-slate-400">{builderSettings.bodyFontSize}px</p>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[0.75rem] font-black uppercase tracking-[0.2em] text-slate-400">Page / Mode</label>
                                            <div className="grid grid-cols-2 gap-2">
                                                <select value={builderSettings.pageSize} onChange={(e) => updateBuilderSetting('pageSize', e.target.value)} className="w-full bg-slate-50 rounded-2xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700 outline-none">
                                                    {PAGE_SIZE_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                                                </select>
                                                <select value={builderSettings.exportMode} onChange={(e) => updateBuilderSetting('exportMode', e.target.value)} className="w-full bg-slate-50 rounded-2xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700 outline-none">
                                                    {EXPORT_MODE_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                                                </select>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid gap-4 xl:grid-cols-[1.2fr_1fr]">
                                        <div className="space-y-3">
                                            <label className="text-[0.75rem] font-black uppercase tracking-[0.2em] text-slate-400">Theme Color</label>
                                            <div className="flex flex-wrap items-center gap-3">
                                                {colors.map((color) => (
                                                    <button
                                                        key={color.hex}
                                                        onClick={() => setThemeColor(color.hex)}
                                                        className={`w-10 h-10 rounded-full border-4 transition-all ${themeColor === color.hex ? 'border-slate-900 scale-110' : 'border-white shadow-md'}`}
                                                        style={{ backgroundColor: color.hex }}
                                                        title={color.name}
                                                    />
                                                ))}
                                                <label className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-bold text-slate-600">
                                                    Custom
                                                    <input type="color" value={builderSettings.customThemeColor} onChange={(e) => { updateBuilderSetting('themeColor', 'custom'); updateBuilderSetting('customThemeColor', e.target.value); }} />
                                                </label>
                                            </div>
                                        </div>
                                        <div className="space-y-3">
                                            <label className="text-[0.75rem] font-black uppercase tracking-[0.2em] text-slate-400">Preview & Export</label>
                                            <div className="flex flex-wrap gap-2">
                                                <button onClick={() => updateBuilderSetting('previewZoom', Math.max(0.7, Number((builderSettings.previewZoom - 0.1).toFixed(2))))} className="px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-black uppercase tracking-[0.16em] text-slate-600">Zoom Out</button>
                                                <button onClick={() => updateBuilderSetting('previewZoom', Math.min(1.4, Number((builderSettings.previewZoom + 0.1).toFixed(2))))} className="px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-black uppercase tracking-[0.16em] text-slate-600">Zoom In</button>
                                                <button onClick={() => updateBuilderSetting('previewZoom', 1)} className="px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-black uppercase tracking-[0.16em] text-slate-600">Fit</button>
                                                <button onClick={handlePrint} className="px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-black uppercase tracking-[0.16em] text-slate-600">Print</button>
                                                <button onClick={handleJsonExport} className="px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-black uppercase tracking-[0.16em] text-slate-600">JSON</button>
                                                <button onClick={handleTxtExport} className="px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-black uppercase tracking-[0.16em] text-slate-600">TXT</button>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="grid gap-4">
                                    <div className="rounded-[28px] bg-slate-50 p-5 border border-slate-100">
                                        <div className="flex items-center justify-between gap-3 mb-4">
                                            <div>
                                                <p className="text-[0.75rem] font-black uppercase tracking-[0.2em] text-slate-400">Section Visibility</p>
                                                <h3 className="text-base font-black text-slate-900 mt-2">Show or hide sections</h3>
                                            </div>
                                            <span className="text-xs font-bold uppercase tracking-[0.16em] text-slate-400">{visibleOrderedSections.length} active</span>
                                        </div>
                                        <div className="grid gap-3 sm:grid-cols-2">
                                            <label className="flex items-center justify-between rounded-2xl border border-slate-100 bg-white px-4 py-3 text-sm font-bold text-slate-700">
                                                Profile Photo
                                                <input type="checkbox" checked={builderSettings.sectionVisibility.profilePhoto} onChange={(e) => updateSectionVisibility('profilePhoto', e.target.checked)} />
                                            </label>
                                            {SECTION_METADATA.map((section) => (
                                                <label key={section.id} className="flex items-center justify-between rounded-2xl border border-slate-100 bg-white px-4 py-3 text-sm font-bold text-slate-700">
                                                    {section.label}
                                                    <input type="checkbox" checked={builderSettings.sectionVisibility[section.id]} onChange={(e) => updateSectionVisibility(section.id, e.target.checked)} />
                                                </label>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="rounded-[28px] bg-slate-50 p-5 border border-slate-100">
                                        <div className="flex items-center justify-between gap-3 mb-4">
                                            <div>
                                                <p className="text-[0.75rem] font-black uppercase tracking-[0.2em] text-slate-400">Section Order</p>
                                                <h3 className="text-base font-black text-slate-900 mt-2">Move sections up or down</h3>
                                            </div>
                                            <span className="text-xs font-bold uppercase tracking-[0.16em] text-slate-400">{getModePreset(builderSettings.cvMode).label}</span>
                                        </div>
                                        <div className="space-y-3">
                                            {builderSettings.sectionOrder.map((sectionId) => {
                                                const section = SECTION_METADATA.find((entry) => entry.id === sectionId);
                                                return (
                                                    <div key={sectionId} className="rounded-2xl border border-slate-100 bg-white px-4 py-3 flex items-center justify-between gap-3">
                                                        <div>
                                                            <p className="text-sm font-black text-slate-800">{section?.label || sectionId}</p>
                                                            <p className="text-xs font-medium text-slate-400">{hasRenderableSectionData(formData, sectionId) ? 'Has content' : 'Hidden until filled'}</p>
                                                        </div>
                                                        <div className="flex gap-2">
                                                            <button onClick={() => moveSectionOrder(sectionId, 'up')} className="w-10 h-10 rounded-xl border border-slate-200 bg-slate-50 text-slate-500"><span className="material-symbols-outlined text-[18px]">arrow_upward</span></button>
                                                            <button onClick={() => moveSectionOrder(sectionId, 'down')} className="w-10 h-10 rounded-xl border border-slate-200 bg-slate-50 text-slate-500"><span className="material-symbols-outlined text-[18px]">arrow_downward</span></button>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CVBuilder;
