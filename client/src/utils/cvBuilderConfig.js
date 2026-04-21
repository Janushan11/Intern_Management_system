export const TEMPLATE_OPTIONS = [
  {
    value: "modern",
    label: "Modern",
    description: "Balanced two-column layout for internships and tech roles.",
    preview: "Clean sidebar with strong hierarchy.",
  },
  {
    value: "classic",
    label: "Classic",
    description: "Traditional single-column resume with ATS-friendly spacing.",
    preview: "Serif-inspired structure for conservative roles.",
  },
  {
    value: "minimal",
    label: "Minimal",
    description: "Low-ink layout with disciplined typography.",
    preview: "Compact and highly readable for one-page CVs.",
  },
  {
    value: "creative",
    label: "Creative",
    description: "Professional accent-driven layout for portfolio-oriented roles.",
    preview: "Bolder heading treatment with subtle visual highlights.",
  },
];

export const THEME_COLOR_OPTIONS = [
  { value: "#2563eb", label: "Blue" },
  { value: "#16a34a", label: "Green" },
  { value: "#111827", label: "Black" },
  { value: "#dc2626", label: "Red" },
];

export const FONT_OPTIONS = [
  { value: "Arial", label: "Arial", pdfFont: "helvetica", preview: "Arial, sans-serif" },
  { value: "Poppins", label: "Poppins", pdfFont: "helvetica", preview: "'Poppins', sans-serif" },
  { value: "Times New Roman", label: "Times New Roman", pdfFont: "times", preview: "'Times New Roman', serif" },
  { value: "Calibri", label: "Calibri", pdfFont: "helvetica", preview: "Calibri, Arial, sans-serif" },
];

export const PAGE_SIZE_OPTIONS = [
  { value: "a4", label: "A4" },
  { value: "letter", label: "Letter" },
];

export const EXPORT_MODE_OPTIONS = [
  { value: "detailed", label: "Full Detailed CV" },
  { value: "onePage", label: "One-Page Optimized" },
];

export const CV_MODE_OPTIONS = [
  {
    value: "internship",
    label: "Internship CV",
    description: "Push projects, skills, and education forward for students and interns.",
    sectionOrder: ["summary", "education", "skills", "projects", "experience", "certifications", "achievements", "references"],
  },
  {
    value: "fresher",
    label: "Fresher CV",
    description: "Balance education, technical strengths, and project work.",
    sectionOrder: ["summary", "skills", "projects", "education", "experience", "certifications", "achievements", "references"],
  },
  {
    value: "experienced",
    label: "Experienced CV",
    description: "Prioritize experience, results, and leadership.",
    sectionOrder: ["summary", "experience", "projects", "skills", "certifications", "achievements", "education", "references"],
  },
  {
    value: "academic",
    label: "Academic CV",
    description: "Emphasize education, certifications, and recognitions.",
    sectionOrder: ["summary", "education", "certifications", "achievements", "projects", "experience", "skills", "references"],
  },
];

export const SECTION_METADATA = [
  { id: "summary", label: "Summary", icon: "notes", description: "Professional introduction" },
  { id: "education", label: "Education", icon: "school", description: "Academic background" },
  { id: "experience", label: "Experience", icon: "work", description: "Professional work history" },
  { id: "skills", label: "Skills", icon: "psychology", description: "Technical, soft, and language skills" },
  { id: "projects", label: "Projects", icon: "rocket_launch", description: "Highlighted projects" },
  { id: "certifications", label: "Certifications", icon: "workspace_premium", description: "Courses and credentials" },
  { id: "achievements", label: "Achievements", icon: "emoji_events", description: "Awards and outcomes" },
  { id: "references", label: "References", icon: "groups", description: "Referees and contacts" },
];

export const DEFAULT_SECTION_ORDER = SECTION_METADATA.map((section) => section.id);

export const DEFAULT_SECTION_VISIBILITY = {
  profilePhoto: true,
  summary: true,
  education: true,
  experience: true,
  skills: true,
  projects: true,
  certifications: true,
  achievements: true,
  references: true,
};

const createId = () => Date.now() + Math.floor(Math.random() * 100000);

export const ARRAY_ITEM_TEMPLATES = {
  education: () => ({ id: createId(), degree: "", school: "", startYear: "", endYear: "", description: "" }),
  experience: () => ({
    id: createId(),
    title: "",
    company: "",
    startDate: "",
    endDate: "",
    currentlyWorking: false,
    description: "",
  }),
  projects: () => ({
    id: createId(),
    title: "",
    role: "",
    organization: "",
    startDate: "",
    endDate: "",
    currentlyWorking: false,
    summary: "",
    technologies: "",
    responsibilities: "",
    achievements: "",
    projectLink: "",
    githubLink: "",
  }),
  certifications: () => ({
    id: createId(),
    title: "",
    organization: "",
    issueDate: "",
    expiryDate: "",
    credentialId: "",
    url: "",
    description: "",
  }),
  achievements: () => ({
    id: createId(),
    title: "",
    organization: "",
    date: "",
    category: "",
    description: "",
    result: "",
    link: "",
  }),
  references: () => ({
    id: createId(),
    name: "",
    position: "",
    company: "",
    contact: "",
  }),
};

export const TEXT_HELPERS = {
  summarySamples: [
    "Motivated software engineering undergraduate with hands-on MERN experience, strong problem-solving skills, and a track record of shipping polished academic and personal projects.",
    "Results-oriented developer focused on building responsive web applications, improving user experience, and collaborating effectively across design and backend teams.",
    "Detail-focused QA and frontend enthusiast with strong communication skills, practical testing knowledge, and experience delivering maintainable React interfaces.",
  ],
  actionVerbs: ["Developed", "Implemented", "Designed", "Tested", "Collaborated", "Optimized", "Led", "Built"],
  projectExamples: [
    "Built a role-based internship portal with responsive dashboards, secure authentication, and PDF-ready reporting.",
    "Implemented reusable React components and optimized API integrations to reduce load times and improve usability.",
    "Collaborated with backend developers to design clean CRUD flows, validation, and status tracking for student workflows.",
  ],
  atsKeywords: {
    internship: ["React", "JavaScript", "REST API", "Teamwork", "Problem Solving", "Git"],
    fresher: ["Frontend Development", "Testing", "Database Design", "Communication", "Agile", "Debugging"],
    experienced: ["Leadership", "Scalability", "Optimization", "Stakeholder Management", "Mentoring", "Architecture"],
    academic: ["Research", "Documentation", "Data Analysis", "Presentation", "Literature Review", "Academic Projects"],
  },
};

export const SOCIAL_LINK_FIELDS = [
  { key: "linkedin", label: "LinkedIn", icon: "link", placeholder: "https://www.linkedin.com/in/janushan" },
  { key: "github", label: "GitHub", icon: "code", placeholder: "https://github.com/janushan" },
  { key: "website", label: "Portfolio", icon: "language", placeholder: "https://janushan.dev" },
  { key: "behance", label: "Behance", icon: "palette", placeholder: "https://www.behance.net/janushan" },
  { key: "dribbble", label: "Dribbble", icon: "sports_basketball", placeholder: "https://dribbble.com/janushan" },
];

export const LANGUAGE_LEVEL_SUGGESTIONS = [
  "Sinhala - Native",
  "Tamil - Intermediate",
  "English - Professional",
];

export const SKILL_LEVEL_SUGGESTIONS = [
  "JavaScript - Advanced",
  "React - Intermediate",
  "Communication - Good",
];

export const createInitialCVData = () => ({
  personal: {
    fullName: "",
    jobTitle: "",
    phone: "",
    email: "",
    location: "",
    linkedin: "",
    github: "",
    website: "",
    behance: "",
    dribbble: "",
    summary: "",
    profilePhoto: null,
    includePhoto: false,
    profilePhotoMeta: null,
  },
  education: [ARRAY_ITEM_TEMPLATES.education()],
  experience: [ARRAY_ITEM_TEMPLATES.experience()],
  skills: {
    technical: "",
    soft: "",
    languages: "",
  },
  projects: [ARRAY_ITEM_TEMPLATES.projects()],
  certifications: [ARRAY_ITEM_TEMPLATES.certifications()],
  achievements: [ARRAY_ITEM_TEMPLATES.achievements()],
  references: [ARRAY_ITEM_TEMPLATES.references()],
});

export const createInitialBuilderSettings = () => ({
  selectedTemplate: "modern",
  themeColor: "#2563eb",
  customThemeColor: "#0d9488",
  fontFamily: "Poppins",
  headingFontSize: 14,
  bodyFontSize: 11,
  pageSize: "a4",
  exportMode: "detailed",
  exportFileName: "",
  previewZoom: 1,
  cvMode: "internship",
  photoShape: "square",
  sectionOrder: [...DEFAULT_SECTION_ORDER],
  sectionVisibility: { ...DEFAULT_SECTION_VISIBILITY },
});

export const mergeWithInitialCVData = (incoming = {}) => {
  const base = createInitialCVData();
  return {
    ...base,
    ...incoming,
    personal: { ...base.personal, ...(incoming.personal || {}) },
    skills: { ...base.skills, ...(incoming.skills || {}) },
    education: Array.isArray(incoming.education) && incoming.education.length ? incoming.education : base.education,
    experience: Array.isArray(incoming.experience) && incoming.experience.length ? incoming.experience : base.experience,
    projects: Array.isArray(incoming.projects) && incoming.projects.length ? incoming.projects : base.projects,
    certifications: Array.isArray(incoming.certifications) && incoming.certifications.length ? incoming.certifications : base.certifications,
    achievements: Array.isArray(incoming.achievements) && incoming.achievements.length ? incoming.achievements : base.achievements,
    references: Array.isArray(incoming.references) && incoming.references.length ? incoming.references : base.references,
  };
};

export const mergeWithInitialBuilderSettings = (incoming = {}) => {
  const base = createInitialBuilderSettings();
  return {
    ...base,
    ...incoming,
    sectionOrder: Array.isArray(incoming.sectionOrder) && incoming.sectionOrder.length ? incoming.sectionOrder : base.sectionOrder,
    sectionVisibility: { ...base.sectionVisibility, ...(incoming.sectionVisibility || {}) },
  };
};

export const getModePreset = (mode) =>
  CV_MODE_OPTIONS.find((option) => option.value === mode) || CV_MODE_OPTIONS[0];

export const getEffectiveThemeColor = (settings) =>
  settings.themeColor === "custom" ? settings.customThemeColor : settings.themeColor;

