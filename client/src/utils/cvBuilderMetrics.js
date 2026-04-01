import { DEFAULT_SECTION_VISIBILITY, getModePreset } from "./cvBuilderConfig";

const splitEntries = (value) =>
  (value || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

const hasText = (value) => typeof value === "string" && value.trim().length > 0;

const hasArrayContent = (items, key) => Array.isArray(items) && items.some((item) => hasText(item[key]));

export const hasRenderableSectionData = (formData, sectionId) => {
  switch (sectionId) {
    case "summary":
      return hasText(formData.personal.summary);
    case "education":
      return hasArrayContent(formData.education, "school");
    case "experience":
      return hasArrayContent(formData.experience, "title");
    case "skills":
      return (
        splitEntries(formData.skills.technical).length > 0 ||
        splitEntries(formData.skills.soft).length > 0 ||
        splitEntries(formData.skills.languages).length > 0
      );
    case "projects":
      return hasArrayContent(formData.projects, "title");
    case "certifications":
      return hasArrayContent(formData.certifications, "title");
    case "achievements":
      return hasArrayContent(formData.achievements, "title");
    case "references":
      return hasArrayContent(formData.references, "name");
    default:
      return false;
  }
};

export const getVisibleOrderedSections = (formData, settings) => {
  const visibility = { ...DEFAULT_SECTION_VISIBILITY, ...(settings.sectionVisibility || {}) };
  return (settings.sectionOrder || [])
    .filter((sectionId) => visibility[sectionId] !== false)
    .filter((sectionId) => hasRenderableSectionData(formData, sectionId));
};

export const calculateCompletion = (formData, errors = {}) => {
  const checks = [
    Boolean(formData.personal.fullName),
    Boolean(formData.personal.email),
    Boolean(formData.personal.phone),
    Boolean(formData.personal.location),
    // Optional but recommended fields (still count towards completion if present)
    Boolean(formData.personal.jobTitle),
    Boolean(formData.personal.summary && formData.personal.summary.length >= 20),
    hasArrayContent(formData.education, "school"),
    hasArrayContent(formData.experience, "title"),
    splitEntries(formData.skills.technical).length > 0,
    hasArrayContent(formData.projects, "title"),
    Object.keys(errors).length === 0,
  ];

  const completed = checks.filter(Boolean).length;
  return Math.round((completed / checks.length) * 100);
};

export const calculateResumeStrength = (formData, errors = {}, mode = "internship") => {
  let score = 0;
  const reasons = [];

  if (formData.personal.summary?.length >= 60) score += 18;
  else reasons.push("Add a stronger summary with measurable value.");

  const technicalSkills = splitEntries(formData.skills.technical);
  if (technicalSkills.length >= 4) score += 16;
  else reasons.push("List at least 4 technical skills relevant to your target role.");

  if (hasArrayContent(formData.projects, "title")) score += 14;
  else reasons.push("Include at least one project to show applied experience.");

  if (hasArrayContent(formData.experience, "title")) score += 18;
  else if (mode === "experienced") reasons.push("Experienced mode benefits from at least one strong work experience entry.");

  if (hasArrayContent(formData.education, "school")) score += 12;
  if (hasArrayContent(formData.certifications, "title")) score += 8;
  if (hasArrayContent(formData.achievements, "title")) score += 6;
  if (hasArrayContent(formData.references, "name")) score += 4;
  if (Object.keys(errors).length === 0) score += 14;
  else reasons.push("Fix validation issues to improve CV quality.");

  let label = "Weak";
  if (score >= 80) label = "Excellent";
  else if (score >= 60) label = "Good";
  else if (score >= 40) label = "Average";

  return {
    score: Math.min(score, 100),
    label,
    reasons: reasons.slice(0, 3),
  };
};

export const getOnePageGuidance = (formData, settings) => {
  const warnings = [];
  const totalProjects = formData.projects.filter((item) => hasText(item.title)).length;
  const totalExperience = formData.experience.filter((item) => hasText(item.title)).length;
  const totalAchievements = formData.achievements.filter((item) => hasText(item.title)).length;
  const totalWords =
    (formData.personal.summary || "").split(/\s+/).filter(Boolean).length +
    formData.experience.reduce((sum, item) => sum + (item.description || "").split(/\s+/).filter(Boolean).length, 0) +
    formData.projects.reduce((sum, item) => sum + (item.summary || "").split(/\s+/).filter(Boolean).length, 0);

  if (settings.exportMode === "onePage") {
    if (totalProjects > 3) warnings.push("One-page mode works best with 2-3 projects.");
    if (totalExperience > 3) warnings.push("Trim work experience to your strongest 2-3 roles for a one-page CV.");
    if (totalAchievements > 3) warnings.push("Summarize achievements into the most relevant highlights.");
    if (totalWords > 450) warnings.push("Your current content may overflow one page. Tighten summaries and responsibilities.");
  }

  return warnings;
};

export const buildTxtSummary = (formData, settings) => {
  const mode = getModePreset(settings.cvMode);
  const sections = getVisibleOrderedSections(formData, settings);
  const lines = [
    formData.personal.fullName || "Resume",
    formData.personal.jobTitle || "",
    [formData.personal.email, formData.personal.phone, formData.personal.location].filter(Boolean).join(" | "),
    "",
    `Mode: ${mode.label}`,
    "",
  ];

  sections.forEach((section) => {
    lines.push(section.toUpperCase());
    if (section === "summary") lines.push(formData.personal.summary || "");
    if (section === "education") {
      formData.education.forEach((item) => {
        if (item.school) lines.push(`${item.degree} - ${item.school} (${item.startYear}${item.endYear ? ` to ${item.endYear}` : ""})`);
      });
    }
    if (section === "experience") {
      formData.experience.forEach((item) => {
        if (item.title) lines.push(`${item.title} - ${item.company} (${item.startDate}${item.endDate ? ` to ${item.endDate}` : ""})`);
      });
    }
    if (section === "skills") {
      lines.push(`Technical: ${formData.skills.technical || "-"}`);
      lines.push(`Soft: ${formData.skills.soft || "-"}`);
      lines.push(`Languages: ${formData.skills.languages || "-"}`);
    }
    if (section === "projects") {
      formData.projects.forEach((item) => {
        if (item.title) lines.push(`${item.title}: ${item.summary}`);
      });
    }
    if (section === "certifications") {
      formData.certifications.forEach((item) => {
        if (item.title) lines.push(`${item.title} - ${item.organization}`);
      });
    }
    if (section === "achievements") {
      formData.achievements.forEach((item) => {
        if (item.title) lines.push(`${item.title}${item.organization ? ` - ${item.organization}` : ""}`);
      });
    }
    if (section === "references") {
      formData.references.forEach((item) => {
        if (item.name) lines.push(`${item.name} - ${item.position}, ${item.company} (${item.contact})`);
      });
    }
    lines.push("");
  });

  return lines.join("\n").trim();
};

