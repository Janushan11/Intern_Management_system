import React from "react";
import { SOCIAL_LINK_FIELDS } from "../../utils/cvBuilderConfig";
import { getVisibleOrderedSections } from "../../utils/cvBuilderMetrics";

const parseLeveledEntries = (value) =>
  (value || "")
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => {
      const parts = entry.split(/\s*-\s*/);
      return {
        label: parts[0] || entry,
        level: parts.slice(1).join(" - "),
      };
    });

const getTemplateStyles = (template, themeColor, settings) => {
  const base = {
    pageClass: "w-full max-w-[210mm] min-h-[297mm] bg-white shadow-2xl overflow-hidden relative",
    headerClass: "px-[15mm] pt-[15mm] pb-[10mm] border-b border-slate-100",
    nameClass: "text-[32px] font-black text-slate-900 leading-none mb-2 tracking-tight",
    roleClass: "text-[14px] font-bold uppercase tracking-[0.2em] mb-4",
    sidebarClass: "w-[65mm] px-[10mm] py-[10mm] border-r border-slate-100 flex flex-col gap-8",
    mainClass: "flex-1 px-[15mm] py-[10mm] flex flex-col gap-8",
    sectionHeadingClass: "text-[14px] font-black text-slate-900 uppercase tracking-widest mb-4 border-b-2 border-slate-100 pb-2",
    minorHeadingClass: "text-[11px] font-black text-slate-900 uppercase tracking-widest mb-3 flex items-center gap-2",
    chipClass: "px-2.5 py-1 rounded-full border text-[10px] font-bold",
    photoClass: settings.photoShape === "round" ? "w-[34mm] h-[34mm] rounded-full" : "w-[35mm] h-[35mm] rounded-2xl",
    singleColumn: false,
    headerStyle: { backgroundColor: template === "creative" ? `${themeColor}10` : template === "minimal" ? "#ffffff" : "#f8fafc" },
  };

  if (template === "classic") {
    return {
      ...base,
      headerClass: "px-[16mm] pt-[14mm] pb-[8mm] border-b border-slate-300",
      pageClass: `${base.pageClass} border border-slate-200`,
      sidebarClass: "hidden",
      mainClass: "px-[16mm] py-[10mm] flex flex-col gap-7",
      nameClass: "text-[30px] font-bold text-slate-900 leading-none mb-2",
      roleClass: "text-[13px] font-semibold uppercase tracking-[0.15em] mb-3",
      sectionHeadingClass: "text-[13px] font-bold text-slate-900 uppercase tracking-[0.18em] mb-3 border-b border-slate-300 pb-2",
      minorHeadingClass: "text-[12px] font-bold text-slate-900 uppercase tracking-[0.14em] mb-3",
      chipClass: "px-2 py-1 rounded-sm border border-slate-300 text-[10px] font-semibold",
      singleColumn: true,
      headerStyle: { backgroundColor: "#ffffff" },
    };
  }

  if (template === "minimal") {
    return {
      ...base,
      headerClass: "px-[15mm] pt-[15mm] pb-[8mm] border-b border-slate-200",
      sidebarClass: "hidden",
      mainClass: "px-[15mm] py-[10mm] flex flex-col gap-7",
      nameClass: "text-[30px] font-black text-slate-900 leading-none mb-2",
      roleClass: "text-[12px] font-semibold uppercase tracking-[0.18em] mb-3 text-slate-600",
      sectionHeadingClass: "text-[12px] font-black text-slate-900 uppercase tracking-[0.22em] mb-3",
      minorHeadingClass: "text-[11px] font-black text-slate-900 uppercase tracking-[0.2em] mb-3",
      chipClass: "px-2 py-1 rounded-full bg-slate-100 text-[10px] font-semibold text-slate-700",
      singleColumn: true,
      headerStyle: { backgroundColor: "#ffffff" },
    };
  }

  if (template === "creative") {
    return {
      ...base,
      headerClass: "px-[15mm] pt-[15mm] pb-[11mm] border-b border-transparent",
      sidebarClass: "w-[68mm] px-[10mm] py-[10mm] bg-slate-50 border-r border-slate-100 flex flex-col gap-8",
      chipClass: "px-2.5 py-1 rounded-full text-[10px] font-bold text-white border border-transparent",
      headerStyle: {
        background: `linear-gradient(135deg, ${themeColor}18 0%, rgba(255,255,255,0.95) 70%)`,
      },
    };
  }

  return base;
};

const PreviewSection = ({ title, accentColor, icon, className, children }) => (
  <section className={className}>
    <div className="flex items-center gap-2 mb-3">
      {icon ? (
        <span className="material-symbols-outlined text-[16px]" style={{ color: accentColor }}>
          {icon}
        </span>
      ) : null}
      <h3 className="font-black uppercase tracking-widest text-slate-900">{title}</h3>
    </div>
    {children}
  </section>
);

const renderTextLevelBar = (level = "") => {
  const normalized = level.toLowerCase();
  let fill = 1;
  if (["native", "excellent", "advanced", "professional"].some((item) => normalized.includes(item))) fill = 4;
  else if (["intermediate", "good", "strong"].some((item) => normalized.includes(item))) fill = 3;
  else if (["basic", "beginner"].some((item) => normalized.includes(item))) fill = 2;

  return (
    <div className="flex items-center gap-1">
      {[0, 1, 2, 3].map((dot) => (
        <span key={dot} className={`h-1.5 w-4 rounded-full ${dot < fill ? "bg-current opacity-100" : "bg-slate-200 opacity-70"}`} />
      ))}
    </div>
  );
};

const CVPreviewPanel = ({ formData, settings, themeColor }) => {
  const styles = getTemplateStyles(settings.selectedTemplate, themeColor, settings);
  const orderedSections = getVisibleOrderedSections(formData, settings);
  const headingSize = `${settings.headingFontSize}px`;
  const bodySize = `${settings.bodyFontSize}px`;
  const fontFamily =
    settings.fontFamily === "Poppins"
      ? "'Poppins', sans-serif"
      : settings.fontFamily === "Times New Roman"
        ? "'Times New Roman', serif"
        : settings.fontFamily === "Calibri"
          ? "Calibri, Arial, sans-serif"
          : "Arial, sans-serif";

  const socialLinks = SOCIAL_LINK_FIELDS.filter(({ key }) => formData.personal[key]).map(({ key, label, icon }) => ({
    key,
    label,
    icon,
    value: formData.personal[key],
  }));

  const skillEntries = parseLeveledEntries(formData.skills.technical);
  const softEntries = parseLeveledEntries(formData.skills.soft);
  const languageEntries = parseLeveledEntries(formData.skills.languages);

  const renderSummary = () => (
    <PreviewSection title="Summary" accentColor={themeColor} icon="notes" className="space-y-3">
      <p className="leading-relaxed text-slate-600" style={{ fontSize: bodySize }}>
        {formData.personal.summary}
      </p>
    </PreviewSection>
  );

  const renderSkills = () => (
    <PreviewSection title="Skills" accentColor={themeColor} icon="psychology" className="space-y-4">
      {skillEntries.length > 0 && (
        <div className="space-y-2">
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Technical</p>
          <div className="space-y-2">
            {skillEntries.map((entry, index) => (
              <div key={`${entry.label}-${index}`} className="flex items-center justify-between gap-3">
                <span className="font-semibold text-slate-700" style={{ fontSize: bodySize }}>
                  {entry.label}
                </span>
                <div className="flex items-center gap-2 text-slate-500" style={{ color: themeColor }}>
                  {entry.level ? renderTextLevelBar(entry.level) : null}
                  {entry.level ? <span className="text-[10px] font-bold uppercase tracking-wide">{entry.level}</span> : null}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {softEntries.length > 0 && (
        <div className="space-y-2">
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Soft Skills</p>
          <div className="flex flex-wrap gap-2">
            {softEntries.map((entry, index) => (
              <span
                key={`${entry.label}-${index}`}
                className={styles.chipClass}
                style={settings.selectedTemplate === "creative" ? { backgroundColor: themeColor } : { borderColor: `${themeColor}40`, color: themeColor }}
              >
                {entry.label}{entry.level ? ` - ${entry.level}` : ""}
              </span>
            ))}
          </div>
        </div>
      )}

      {languageEntries.length > 0 && (
        <div className="space-y-2">
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Languages</p>
          <div className="space-y-2">
            {languageEntries.map((entry, index) => (
              <div key={`${entry.label}-${index}`} className="flex items-center justify-between gap-3 text-slate-700">
                <span className="font-semibold" style={{ fontSize: bodySize }}>
                  {entry.label}
                </span>
                <span className="text-[10px] font-bold uppercase tracking-[0.16em]" style={{ color: themeColor }}>
                  {entry.level || "Working"}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </PreviewSection>
  );

  const renderEducation = () => (
    <PreviewSection title="Education" accentColor={themeColor} icon="school" className="space-y-5">
      {formData.education.map(
        (edu) =>
          edu.school && (
            <div key={edu.id} className="space-y-1.5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-black text-slate-900" style={{ fontSize: headingSize }}>
                    {edu.degree}
                  </p>
                  <p className="font-semibold text-slate-600" style={{ fontSize: bodySize }}>
                    {edu.school}
                  </p>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-[0.16em]" style={{ color: themeColor }}>
                  {edu.startYear}{edu.endYear ? ` - ${edu.endYear}` : ""}
                </span>
              </div>
              {edu.description ? (
                <p className="text-slate-600 leading-relaxed" style={{ fontSize: bodySize }}>
                  {edu.description}
                </p>
              ) : null}
            </div>
          )
      )}
    </PreviewSection>
  );

  const renderExperience = () => (
    <PreviewSection title="Experience" accentColor={themeColor} icon="work" className="space-y-5">
      {formData.experience.map(
        (exp) =>
          exp.title && (
            <div key={exp.id} className="space-y-1.5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-black text-slate-900" style={{ fontSize: headingSize }}>
                    {exp.title}
                  </p>
                  <p className="font-semibold" style={{ fontSize: bodySize, color: themeColor }}>
                    {exp.company}
                  </p>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                  {exp.startDate}
                  {exp.currentlyWorking ? " - Present" : exp.endDate ? ` - ${exp.endDate}` : ""}
                </span>
              </div>
              <p className="text-slate-600 leading-relaxed whitespace-pre-line" style={{ fontSize: bodySize }}>
                {exp.description}
              </p>
            </div>
          )
      )}
    </PreviewSection>
  );

  const renderProjects = () => (
    <PreviewSection title="Projects" accentColor={themeColor} icon="rocket_launch" className="space-y-5">
      {formData.projects.map(
        (project) =>
          project.title && (
            <div key={project.id} className="space-y-2">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-black text-slate-900" style={{ fontSize: headingSize }}>
                    {project.title}
                  </p>
                  <p className="font-semibold" style={{ fontSize: bodySize, color: themeColor }}>
                    {project.role}
                    {project.organization ? ` @ ${project.organization}` : ""}
                  </p>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                  {project.startDate}
                  {project.currentlyWorking ? " - Present" : project.endDate ? ` - ${project.endDate}` : ""}
                </span>
              </div>
              <p className="text-slate-600 leading-relaxed" style={{ fontSize: bodySize }}>
                {project.summary}
              </p>
              {project.technologies ? (
                <div className="flex flex-wrap gap-2">
                  {project.technologies.split(",").map((tech, index) =>
                    tech.trim() ? (
                      <span
                        key={`${tech}-${index}`}
                        className={styles.chipClass}
                        style={settings.selectedTemplate === "creative" ? { backgroundColor: themeColor } : { borderColor: `${themeColor}35`, color: themeColor }}
                      >
                        {tech.trim()}
                      </span>
                    ) : null
                  )}
                </div>
              ) : null}
            </div>
          )
      )}
    </PreviewSection>
  );

  const renderCertifications = () => (
    <PreviewSection title="Certifications" accentColor={themeColor} icon="workspace_premium" className="space-y-4">
      {formData.certifications.map(
        (cert) =>
          cert.title && (
            <div key={cert.id} className="space-y-1">
              <p className="font-black text-slate-900" style={{ fontSize: bodySize }}>
                {cert.title}
              </p>
              <p className="font-semibold" style={{ fontSize: `${settings.bodyFontSize - 1}px`, color: themeColor }}>
                {cert.organization}
              </p>
              {cert.issueDate ? (
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                  {cert.issueDate}
                  {cert.expiryDate ? ` - ${cert.expiryDate}` : ""}
                </p>
              ) : null}
            </div>
          )
      )}
    </PreviewSection>
  );

  const renderAchievements = () => (
    <PreviewSection title="Achievements" accentColor={themeColor} icon="emoji_events" className="space-y-4">
      {formData.achievements.map(
        (award) =>
          award.title && (
            <div key={award.id} className="space-y-1">
              <p className="font-black text-slate-900" style={{ fontSize: bodySize }}>
                {award.title}
              </p>
              <p className="font-semibold" style={{ fontSize: `${settings.bodyFontSize - 1}px`, color: themeColor }}>
                {award.category}
                {award.organization ? ` · ${award.organization}` : ""}
              </p>
              <p className="text-slate-600 leading-relaxed" style={{ fontSize: bodySize }}>
                {award.description}
              </p>
            </div>
          )
      )}
    </PreviewSection>
  );

  const renderReferences = () => (
    <PreviewSection title="References" accentColor={themeColor} icon="groups" className="space-y-4">
      {formData.references.map(
        (ref) =>
          ref.name && (
            <div key={ref.id} className="space-y-1">
              <p className="font-black text-slate-900" style={{ fontSize: bodySize }}>
                {ref.name}
              </p>
              <p className="font-semibold text-slate-600" style={{ fontSize: `${settings.bodyFontSize - 1}px` }}>
                {ref.position} · {ref.company}
              </p>
              <p className="font-semibold" style={{ fontSize: `${settings.bodyFontSize - 1}px`, color: themeColor }}>
                {ref.contact}
              </p>
            </div>
          )
      )}
    </PreviewSection>
  );

  const sectionRenderers = {
    summary: renderSummary,
    education: renderEducation,
    experience: renderExperience,
    skills: renderSkills,
    projects: renderProjects,
    certifications: renderCertifications,
    achievements: renderAchievements,
    references: renderReferences,
  };

  const sidebarIds = settings.selectedTemplate === "creative" || settings.selectedTemplate === "modern"
    ? ["summary", "skills", "certifications", "references"]
    : [];

  const sidebarSections = orderedSections.filter((id) => sidebarIds.includes(id));
  const mainSections = orderedSections.filter((id) => !sidebarIds.includes(id));
  const singleColumnSections = settings.selectedTemplate === "classic" || settings.selectedTemplate === "minimal"
    ? orderedSections
    : [];

  return (
    <div className="flex-1 overflow-y-auto custom-scrollbar flex justify-center items-start pt-6 pb-8 px-2 md:px-4 xl:px-6 2xl:px-8 relative z-10 print:px-0 print:pt-0 print:pb-0">
      <div className="w-full flex justify-center">
      <div
        className="origin-top transition-transform duration-300"
        style={{ transform: `scale(${settings.previewZoom})`, transformOrigin: "top center" }}
      >
        <div className={styles.pageClass} style={{ fontFamily, boxShadow: "0 0 50px rgba(15,23,42,0.12)" }}>
          <div className={styles.headerClass} style={styles.headerStyle}>
            <div className="flex justify-between items-start gap-6">
              <div className="flex-1 min-w-0">
                <h1 className={styles.nameClass}>{formData.personal.fullName || "Your Name"}</h1>
                <p className={styles.roleClass} style={{ color: themeColor }}>
                  {formData.personal.jobTitle || "Target Job Title"}
                </p>
                <div className="flex flex-wrap gap-y-2 gap-x-4 text-slate-600" style={{ fontSize: `${settings.bodyFontSize - 1}px` }}>
                  {formData.personal.email ? <span>{formData.personal.email}</span> : null}
                  {formData.personal.phone ? <span>{formData.personal.phone}</span> : null}
                  {formData.personal.location ? <span>{formData.personal.location}</span> : null}
                </div>
                {socialLinks.length > 0 ? (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {socialLinks.map((link) => (
                      <span
                        key={link.key}
                        className={styles.chipClass}
                        style={settings.selectedTemplate === "creative" ? { backgroundColor: themeColor } : { borderColor: `${themeColor}35`, color: themeColor }}
                      >
                        {link.label}
                      </span>
                    ))}
                  </div>
                ) : null}
              </div>

              {settings.sectionVisibility.profilePhoto && formData.personal.includePhoto && formData.personal.profilePhoto ? (
                <div className={`overflow-hidden border-4 border-white shadow-lg bg-slate-100 shrink-0 ${styles.photoClass}`}>
                  <img src={formData.personal.profilePhoto} alt="Profile" className="w-full h-full object-cover" />
                </div>
              ) : null}
            </div>
          </div>

          {styles.singleColumn ? (
            <div className={styles.mainClass}>
              {singleColumnSections.map((sectionId) => (
                <div key={sectionId}>{sectionRenderers[sectionId]?.()}</div>
              ))}
            </div>
          ) : (
            <div className="flex flex-1">
              <div className={styles.sidebarClass}>
                {sidebarSections.map((sectionId) => (
                  <div key={sectionId}>{sectionRenderers[sectionId]?.()}</div>
                ))}
              </div>
              <div className={styles.mainClass}>
                {mainSections.map((sectionId) => (
                  <div key={sectionId}>{sectionRenderers[sectionId]?.()}</div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      </div>
    </div>
  );
};

export default CVPreviewPanel;
