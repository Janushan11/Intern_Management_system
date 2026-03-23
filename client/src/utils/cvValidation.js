const SRI_LANKAN_PHONE_REGEX = /^(?:\+94|0)(?:7\d|1\d|2\d|3\d|4\d|5\d|6\d|8\d|9\d)\d{7}$/;
const OPTIONAL_NIC_REGEX = /^(\d{9}[VvXx]|\d{12})$/;

const LINKEDIN_REGEX = /^https?:\/\/(www\.)?linkedin\.com\/(in|pub|company)\/[A-Za-z0-9-_.%]+\/?$/i;
const GITHUB_REGEX = /^https?:\/\/(www\.)?github\.com\/[A-Za-z0-9-]+(?:\/[A-Za-z0-9_.-]+)?\/?$/i;
const BEHANCE_REGEX = /^https?:\/\/(www\.)?behance\.net\/[A-Za-z0-9_.-]+\/?$/i;
const DRIBBBLE_REGEX = /^https?:\/\/(www\.)?dribbble\.com\/[A-Za-z0-9_.-]+\/?$/i;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FULL_NAME_REGEX = /^[A-Za-z.\s]{3,}$/;
const LOCATION_REGEX = /^[A-Za-z\s.,'-]{2,}$/;

export const SRI_LANKAN_LOCATION_SUGGESTIONS = [
  "Colombo",
  "Kandy",
  "Galle",
  "Jaffna",
  "Kurunegala",
  "Negombo",
  "Matara",
  "Batticaloa",
  "Anuradhapura",
  "Trincomalee",
  "Ratnapura",
  "Badulla",
];

export const SRI_LANKAN_LANGUAGE_PRESETS = ["English", "Sinhala", "Tamil"];

const MONTH_LOOKUP = {
  jan: 0,
  january: 0,
  feb: 1,
  february: 1,
  mar: 2,
  march: 2,
  apr: 3,
  april: 3,
  may: 4,
  jun: 5,
  june: 5,
  jul: 6,
  july: 6,
  aug: 7,
  august: 7,
  sep: 8,
  sept: 8,
  september: 8,
  oct: 9,
  october: 9,
  nov: 10,
  november: 10,
  dec: 11,
  december: 11,
};

const IMAGE_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

const currentYear = new Date().getFullYear();

const normalizeString = (value) => (typeof value === "string" ? value.trim() : value);

const normalizeLine = (value) =>
  normalizeString(value)
    ?.replace(/\s+/g, " ")
    .replace(/\s*,\s*/g, ", ");

const normalizeListValue = (value) =>
  normalizeLine(value)
    ?.split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .join(", ") || "";

const normalizeUrl = (value) => {
  const normalized = normalizeString(value);
  if (!normalized) return "";
  if (/^https?:\/\//i.test(normalized)) return normalized;
  return `https://${normalized}`;
};

const createEmptyItem = (item) =>
  Object.keys(item).reduce((acc, key) => {
    acc[key] = "";
    return acc;
  }, {});

const normalizeArraySection = (items) =>
  items.map((item) =>
    Object.entries(item).reduce((acc, [key, value]) => {
      if (typeof value === "string") {
        acc[key] = normalizeLine(value) || "";
      } else {
        acc[key] = value;
      }
      return acc;
    }, {})
  );

export const normalizeCVData = (formData) => ({
  ...formData,
  personal: {
    ...formData.personal,
    fullName: normalizeLine(formData.personal.fullName) || "",
    jobTitle: normalizeLine(formData.personal.jobTitle) || "",
    phone: normalizeLine(formData.personal.phone) || "",
    email: normalizeString(formData.personal.email) || "",
    location: normalizeLine(formData.personal.location) || "",
    linkedin: normalizeUrl(formData.personal.linkedin),
    github: normalizeUrl(formData.personal.github),
    website: normalizeUrl(formData.personal.website),
    behance: normalizeUrl(formData.personal.behance),
    dribbble: normalizeUrl(formData.personal.dribbble),
    summary: normalizeLine(formData.personal.summary) || "",
    profilePhoto: formData.personal.profilePhoto || null,
    includePhoto: Boolean(formData.personal.includePhoto),
    profilePhotoMeta: formData.personal.profilePhotoMeta || null,
  },
  education: normalizeArraySection(formData.education),
  experience: normalizeArraySection(formData.experience).map((experience) => ({
    ...experience,
    currentlyWorking: Boolean(experience.currentlyWorking),
    endDate: experience.currentlyWorking ? "" : experience.endDate,
  })),
  skills: {
    technical: normalizeListValue(formData.skills.technical),
    soft: normalizeListValue(formData.skills.soft),
    languages: normalizeListValue(formData.skills.languages),
  },
  projects: normalizeArraySection(formData.projects).map((project) => ({
    ...project,
    currentlyWorking: Boolean(project.currentlyWorking),
    endDate: project.currentlyWorking ? "" : project.endDate,
    projectLink: normalizeUrl(project.projectLink),
    githubLink: normalizeUrl(project.githubLink),
  })),
  certifications: normalizeArraySection(formData.certifications).map((cert) => ({
    ...cert,
    url: normalizeUrl(cert.url),
  })),
  achievements: normalizeArraySection(formData.achievements).map((achievement) => ({
    ...achievement,
    link: normalizeUrl(achievement.link),
  })),
  references: normalizeArraySection(formData.references),
});

const isValidUrl = (value) => {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return ["http:", "https:"].includes(parsed.protocol);
  } catch {
    return false;
  }
};

const isValidEmail = (value) => EMAIL_REGEX.test(value);
const isValidLinkedInUrl = (value) => !value || LINKEDIN_REGEX.test(value);
const isValidGitHubUrl = (value) => !value || GITHUB_REGEX.test(value);
const isValidBehanceUrl = (value) => !value || BEHANCE_REGEX.test(value);
const isValidDribbbleUrl = (value) => !value || DRIBBBLE_REGEX.test(value);
const isValidSriLankanPhone = (value) => SRI_LANKAN_PHONE_REGEX.test(value);

const parseYear = (value) => {
  if (!/^\d{4}$/.test(value)) return null;
  const year = Number(value);
  if (year < 1980 || year > currentYear + 1) return null;
  return year;
};

const parseDateValue = (value) => {
  const normalized = normalizeString(value);
  if (!normalized) return null;
  const lowered = normalized.toLowerCase();

  if (["present", "current", "ongoing", "currently"].includes(lowered)) {
    return { sort: Number.MAX_SAFE_INTEGER, label: normalized, isPresent: true };
  }

  if (/^\d{4}-\d{2}$/.test(normalized)) {
    const [year, month] = normalized.split("-").map(Number);
    return { sort: year * 100 + month, label: normalized, isPresent: false };
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(normalized)) {
    const [year, month, day] = normalized.split("-").map(Number);
    return { sort: year * 10000 + month * 100 + day, label: normalized, isPresent: false };
  }

  const monthYearMatch = normalized.match(/^([A-Za-z]+)\s+(\d{4})$/);
  if (monthYearMatch) {
    const monthKey = monthYearMatch[1].toLowerCase();
    const year = Number(monthYearMatch[2]);
    const month = MONTH_LOOKUP[monthKey];
    if (month !== undefined && year >= 1980 && year <= currentYear + 1) {
      return { sort: year * 100 + (month + 1), label: normalized, isPresent: false };
    }
  }

  const parsed = Date.parse(normalized);
  if (!Number.isNaN(parsed)) {
    const date = new Date(parsed);
    return {
      sort: date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate(),
      label: normalized,
      isPresent: false,
    };
  }

  return null;
};

const splitEntries = (value) =>
  (value || "")
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);

const duplicateEntries = (entries) => {
  const seen = new Set();
  const duplicates = new Set();

  entries.forEach((entry) => {
    const normalized = entry.split(/\s*-\s*/)[0].trim().toLowerCase();
    if (seen.has(normalized)) duplicates.add(entry);
    seen.add(normalized);
  });

  return [...duplicates];
};

const isEmptyDynamicItem = (item, ignoredKeys = ["id"]) =>
  Object.entries(item).every(([key, value]) => {
    if (ignoredKeys.includes(key)) return true;
    if (typeof value === "boolean") return value === false;
    return !normalizeString(value);
  });

const setError = (errors, path, message) => {
  if (!errors[path]) {
    errors[path] = message;
  }
};

const validatePersonal = (personal, errors) => {
  if (!personal.fullName) setError(errors, "personal.fullName", "Full name is required.");
  else if (!FULL_NAME_REGEX.test(personal.fullName))
    setError(errors, "personal.fullName", "Enter at least 3 characters using letters, spaces, and dots only.");

  if (!personal.jobTitle) setError(errors, "personal.jobTitle", "Job title is required.");

  if (!personal.phone) setError(errors, "personal.phone", "Phone number is required.");
  else if (!isValidSriLankanPhone(personal.phone))
    setError(errors, "personal.phone", "Enter a valid Sri Lankan mobile or landline number.");

  if (!personal.email) setError(errors, "personal.email", "Email address is required.");
  else if (!isValidEmail(personal.email))
    setError(errors, "personal.email", "Enter a valid email address.");

  if (!personal.location) setError(errors, "personal.location", "Location is required.");
  else if (!LOCATION_REGEX.test(personal.location))
    setError(errors, "personal.location", "Enter a valid Sri Lankan city or district.");

  if (personal.linkedin && !isValidLinkedInUrl(personal.linkedin))
    setError(errors, "personal.linkedin", "Enter a valid LinkedIn profile URL.");

  if (personal.website && !isValidUrl(personal.website))
    setError(errors, "personal.website", "Enter a valid website URL.");

  if (personal.github && !isValidGitHubUrl(personal.github))
    setError(errors, "personal.github", "Enter a valid GitHub profile or repository URL.");

  if (personal.behance && !isValidBehanceUrl(personal.behance))
    setError(errors, "personal.behance", "Enter a valid Behance profile URL.");

  if (personal.dribbble && !isValidDribbbleUrl(personal.dribbble))
    setError(errors, "personal.dribbble", "Enter a valid Dribbble profile URL.");

  if (!personal.summary) setError(errors, "personal.summary", "Professional summary is required.");
  else if (personal.summary.length < 30)
    setError(errors, "personal.summary", "Summary should be at least 30 characters.");
  else if (personal.summary.length > 500)
    setError(errors, "personal.summary", "Summary should stay within 500 characters.");

  if (typeof personal.includePhoto !== "boolean")
    setError(errors, "personal.includePhoto", "Photo toggle must be true or false.");

  const photoMeta = personal.profilePhotoMeta;
  if (photoMeta?.type && !IMAGE_MIME_TYPES.has(photoMeta.type))
    setError(errors, "personal.profilePhoto", "Only JPG, JPEG, PNG, or WEBP images are allowed.");
};

const validateEducation = (education, errors) => {
  education.forEach((item, index) => {
    if (isEmptyDynamicItem(item)) return;

    const prefix = `education.${index}`;
    const startYear = parseYear(item.startYear);
    const endYear = parseYear(item.endYear);

    if (!item.degree) setError(errors, `${prefix}.degree`, "Degree or qualification is required.");
    if (!item.school) setError(errors, `${prefix}.school`, "School or institute is required.");

    if (!item.startYear) setError(errors, `${prefix}.startYear`, "Start year is required.");
    else if (startYear === null)
      setError(errors, `${prefix}.startYear`, "Enter a valid 4-digit year between 1980 and next year.");

    if (!item.endYear) setError(errors, `${prefix}.endYear`, "End year is required.");
    else if (endYear === null)
      setError(errors, `${prefix}.endYear`, "Enter a valid 4-digit year between 1980 and next year.");

    if (startYear !== null && endYear !== null && endYear < startYear)
      setError(errors, `${prefix}.endYear`, "End year must be the same as or after the start year.");

    if (item.description && item.description.length > 500)
      setError(errors, `${prefix}.description`, "Education description should stay within 500 characters.");
  });
};

const validateExperience = (experience, errors) => {
  experience.forEach((item, index) => {
    if (isEmptyDynamicItem(item)) return;

    const prefix = `experience.${index}`;
    const startDate = parseDateValue(item.startDate);
    const endDate = parseDateValue(item.endDate);

    if (!item.title) setError(errors, `${prefix}.title`, "Role title is required.");
    if (!item.company) setError(errors, `${prefix}.company`, "Company or organization is required.");

    if (!item.startDate) setError(errors, `${prefix}.startDate`, "Start date is required.");
    else if (!startDate)
      setError(errors, `${prefix}.startDate`, "Enter a valid start date such as 2024-03 or March 2024.");

    if (item.currentlyWorking) {
      if (item.endDate) setError(errors, `${prefix}.endDate`, "End date should stay empty while currently working.");
    } else if (!item.endDate) {
      setError(errors, `${prefix}.endDate`, "End date is required. Use Present if ongoing.");
    } else if (!endDate) {
      setError(errors, `${prefix}.endDate`, "Enter a valid end date or use Present.");
    }

    if (startDate && endDate && !item.currentlyWorking && !endDate.isPresent && endDate.sort < startDate.sort)
      setError(errors, `${prefix}.endDate`, "End date must be the same as or after the start date.");

    if (!item.description) setError(errors, `${prefix}.description`, "Experience description is required.");
    else if (item.description.length < 20)
      setError(errors, `${prefix}.description`, "Experience description should be at least 20 characters.");
  });
};

const validateSkills = (skills, errors) => {
  const technical = splitEntries(skills.technical);
  const soft = splitEntries(skills.soft);
  const languages = splitEntries(skills.languages);

  if (technical.length === 0) {
    setError(errors, "skills.technical", "Add at least one technical skill.");
  }

  const skillDuplicates = duplicateEntries([...technical, ...soft]);
  if (skillDuplicates.length > 0) {
    const message = `Remove duplicate skills: ${skillDuplicates.join(", ")}.`;
    setError(errors, "skills.technical", message);
    setError(errors, "skills.soft", message);
  }

  const languageDuplicates = duplicateEntries(languages);
  if (languageDuplicates.length > 0) {
    setError(errors, "skills.languages", `Remove duplicate languages: ${languageDuplicates.join(", ")}.`);
  }
};

const validateProjects = (projects, errors) => {
  projects.forEach((item, index) => {
    if (isEmptyDynamicItem(item, ["id", "currentlyWorking"])) return;

    const prefix = `projects.${index}`;
    const startDate = parseDateValue(item.startDate);
    const endDate = parseDateValue(item.endDate);

    if (!item.title) setError(errors, `${prefix}.title`, "Project title is required.");
    if (!item.role) setError(errors, `${prefix}.role`, "Project role is required.");

    if (!item.startDate) setError(errors, `${prefix}.startDate`, "Project start date is required.");
    else if (!startDate)
      setError(errors, `${prefix}.startDate`, "Enter a valid start date such as 2024-03 or March 2024.");

    if (item.currentlyWorking) {
      if (item.endDate) setError(errors, `${prefix}.endDate`, "End date should be empty while currently working.");
    } else {
      if (!item.endDate) setError(errors, `${prefix}.endDate`, "Project end date is required.");
      else if (!endDate)
        setError(errors, `${prefix}.endDate`, "Enter a valid end date.");
      else if (startDate && endDate.sort < startDate.sort)
        setError(errors, `${prefix}.endDate`, "End date must be the same as or after the start date.");
    }

    if (!item.summary) setError(errors, `${prefix}.summary`, "Project summary is required.");
    else if (item.summary.length < 20)
      setError(errors, `${prefix}.summary`, "Project summary should be at least 20 characters.");

    const technologies = splitEntries(item.technologies);
    if (technologies.length === 0) {
      setError(errors, `${prefix}.technologies`, "Add at least one technology.");
    } else {
      const techDuplicates = duplicateEntries(technologies);
      if (techDuplicates.length > 0) {
        setError(errors, `${prefix}.technologies`, `Remove duplicate technologies: ${techDuplicates.join(", ")}.`);
      }
    }

    if (item.projectLink && !isValidUrl(item.projectLink))
      setError(errors, `${prefix}.projectLink`, "Enter a valid project URL.");

    if (item.githubLink && !isValidGitHubUrl(item.githubLink))
      setError(errors, `${prefix}.githubLink`, "Enter a valid GitHub repository URL.");
  });
};

const validateCertifications = (certifications, errors) => {
  certifications.forEach((item, index) => {
    if (isEmptyDynamicItem(item)) return;

    const prefix = `certifications.${index}`;
    const issueDate = parseDateValue(item.issueDate);
    const expiryDate = parseDateValue(item.expiryDate);

    if (!item.title) setError(errors, `${prefix}.title`, "Certification title is required.");
    if (!item.organization) setError(errors, `${prefix}.organization`, "Issuing organization is required.");

    if (!item.issueDate) setError(errors, `${prefix}.issueDate`, "Issue date is required.");
    else if (!issueDate)
      setError(errors, `${prefix}.issueDate`, "Enter a valid issue date.");

    if (item.expiryDate) {
      if (!expiryDate) setError(errors, `${prefix}.expiryDate`, "Enter a valid expiry date.");
      else if (issueDate && expiryDate.sort < issueDate.sort)
        setError(errors, `${prefix}.expiryDate`, "Expiry date must be after the issue date.");
    }

    if (item.url && !isValidUrl(item.url))
      setError(errors, `${prefix}.url`, "Enter a valid certificate URL.");
  });
};

const validateAchievements = (achievements, errors) => {
  achievements.forEach((item, index) => {
    if (isEmptyDynamicItem(item)) return;

    const prefix = `achievements.${index}`;
    const achievementDate = parseDateValue(item.date);

    if (!item.title) setError(errors, `${prefix}.title`, "Achievement title is required.");

    if (!item.date) setError(errors, `${prefix}.date`, "Achievement date is required.");
    else if (!achievementDate)
      setError(errors, `${prefix}.date`, "Enter a valid achievement date.");

    if (!item.category) setError(errors, `${prefix}.category`, "Achievement category is required.");

    if (!item.description) setError(errors, `${prefix}.description`, "Achievement description is required.");

    if (item.link && !isValidUrl(item.link))
      setError(errors, `${prefix}.link`, "Enter a valid reference URL.");
  });
};

const validateReferences = (references, errors) => {
  references.forEach((item, index) => {
    if (isEmptyDynamicItem(item)) return;

    const prefix = `references.${index}`;
    const contact = normalizeString(item.contact) || "";

    if (!item.name) setError(errors, `${prefix}.name`, "Reference name is required.");
    if (!item.position) setError(errors, `${prefix}.position`, "Reference position is required.");
    if (!item.company) setError(errors, `${prefix}.company`, "Reference company is required.");

    if (!contact) setError(errors, `${prefix}.contact`, "A reference contact is required.");
    else if (!isValidEmail(contact) && !isValidSriLankanPhone(contact))
      setError(errors, `${prefix}.contact`, "Use a valid Sri Lankan phone number or email address.");
  });
};

export const validateCVForm = (rawFormData) => {
  const formData = normalizeCVData(rawFormData);
  const errors = {};

  validatePersonal(formData.personal, errors);
  validateEducation(formData.education, errors);
  validateExperience(formData.experience, errors);
  validateSkills(formData.skills, errors);
  validateProjects(formData.projects, errors);
  validateCertifications(formData.certifications, errors);
  validateAchievements(formData.achievements, errors);
  validateReferences(formData.references, errors);

  return {
    normalizedData: formData,
    errors,
    firstInvalidPath: Object.keys(errors)[0] || null,
  };
};

export const getSectionErrors = (rawFormData, section) => {
  const { errors } = validateCVForm(rawFormData);
  return Object.fromEntries(Object.entries(errors).filter(([path]) => path.startsWith(`${section}.`)));
};

export const validateProfilePhotoFile = (file) => {
  if (!file) return null;
  if (!IMAGE_MIME_TYPES.has(file.type)) {
    return "Only JPG, JPEG, PNG, or WEBP images are allowed.";
  }
  return null;
};

export const buildProfilePhotoMeta = (file) => {
  if (!file) return null;
  return {
    name: file.name,
    type: file.type,
    size: file.size,
  };
};

export const createFreshArrayItemErrors = (item) => createEmptyItem(item);

export const CV_VALIDATION_CONSTANTS = {
  SRI_LANKAN_PHONE_REGEX,
  OPTIONAL_NIC_REGEX,
};
