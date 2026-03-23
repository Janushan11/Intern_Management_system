import jsPDF from 'jspdf';
import { FONT_OPTIONS, SOCIAL_LINK_FIELDS } from './cvBuilderConfig';
import { getVisibleOrderedSections } from './cvBuilderMetrics';

const parseLeveledEntries = (value) =>
  (value || '')
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => {
      const parts = entry.split(/\s*-\s*/);
      return {
        label: parts[0] || entry,
        level: parts.slice(1).join(' - '),
      };
    });

<<<<<<< Updated upstream
    const primaryColor = themeColor;
    const secondaryColor = '#475569'; // Slate 600
    const lightColor = '#94a3b8'; // Slate 400

    // --- Helper: Hex to RGB ---
    const hexToRgb = (hex) => {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? [
            parseInt(result[1], 16),
            parseInt(result[2], 16),
            parseInt(result[3], 16)
        ] : [13, 148, 136];
    };

    const rgb = hexToRgb(primaryColor);

    // --- Header ---
    doc.setFillColor(...rgb);
    doc.rect(0, 0, 210, 45, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(28);
    doc.text(formData.personal.fullName.toUpperCase() || 'YOUR NAME', 105, 20, { align: 'center' });

    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text(formData.personal.jobTitle.toUpperCase() || 'DESIGNATION', 105, 30, { align: 'center' });

    doc.setFontSize(9);
    const contactInfo = `${formData.personal.email || 'email@example.com'}  |  ${formData.personal.phone || 'phone'}  |  ${formData.personal.location || 'location'}`;
    doc.text(contactInfo, 105, 38, { align: 'center' });

    let currentY = 55;

    // --- Sections Helper ---
    const addSectionTitle = (title) => {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(11);
        doc.setTextColor(...rgb);
        doc.text(title.toUpperCase(), 15, currentY);

        currentY += 2;
        doc.setDrawColor(...rgb);
        doc.setLineWidth(0.5);
        doc.line(15, currentY, 195, currentY);
        currentY += 8;
    };

    // --- Summary ---
    if (formData.personal.summary) {
        addSectionTitle('Professional Summary');
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(10);
        doc.setTextColor(71, 85, 105);
        const splitSummary = doc.splitTextToSize(formData.personal.summary, 180);
        doc.text(splitSummary, 15, currentY);
        currentY += (splitSummary.length * 5) + 8;
    }

    // --- Experience ---
    if (formData.experience.length > 0 && formData.experience[0].title) {
        addSectionTitle('Professional Experience');
        formData.experience.forEach(exp => {
            if (currentY > 260) { doc.addPage(); currentY = 20; }

            doc.setFont('helvetica', 'bold');
            doc.setFontSize(10);
            doc.setTextColor(30, 41, 59);
            doc.text(exp.title.toUpperCase(), 15, currentY);

            doc.setFont('helvetica', 'normal');
            doc.setFontSize(9);
            doc.setTextColor(...rgb);
            doc.text(exp.company.toUpperCase(), 15, currentY + 5);

            doc.setTextColor(148, 163, 184);
            doc.text(exp.startDate || '', 195, currentY, { align: 'right' });

            doc.setTextColor(71, 85, 105);
            const desc = doc.splitTextToSize(exp.description || '', 180);
            doc.text(desc, 15, currentY + 12);
            currentY += (desc.length * 4.5) + 18;
        });
        currentY += 5;
    }

    // --- Education ---
    if (formData.education.length > 0 && formData.education[0].degree) {
        addSectionTitle('Education');
        formData.education.forEach(edu => {
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(10);
            doc.setTextColor(30, 41, 59);
            doc.text(edu.degree, 15, currentY);

            doc.setFont('helvetica', 'normal');
            doc.text(edu.school, 15, currentY + 5);
            doc.text(edu.startYear || '', 195, currentY, { align: 'right' });
            currentY += 15;
        });
        currentY += 5;
    }

    // --- Skills ---
    if (formData.skills.technical || formData.skills.soft) {
        addSectionTitle('Skills & Expertise');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(30, 41, 59);
        doc.text('Technical:', 15, currentY);
        doc.setFont('helvetica', 'normal');
        const tech = doc.splitTextToSize(formData.skills.technical || 'N/A', 150);
        doc.text(tech, 40, currentY);
        currentY += (tech.length * 5) + 5;

        doc.setFont('helvetica', 'bold');
        doc.text('Soft Skills:', 15, currentY);
        doc.setFont('helvetica', 'normal');
        const soft = doc.splitTextToSize(formData.skills.soft || 'N/A', 150);
        doc.text(soft, 40, currentY);
        currentY += (soft.length * 5) + 10;
    }

    doc.save(`${formData.personal.fullName || 'SkillNest'}_CV.pdf`);
=======
const getPdfFont = (fontFamily) =>
  FONT_OPTIONS.find((option) => option.value === fontFamily)?.pdfFont || 'helvetica';

const clampText = (value, maxLength) => {
  if (!value) return '';
  return value.length > maxLength ? `${value.slice(0, maxLength - 3)}...` : value;
>>>>>>> Stashed changes
};

const getTemplatePalette = (template, themeColor) => {
  if (template === 'creative') {
    return {
      accent: themeColor,
      border: '#E2E8F0',
      heading: '#0F172A',
      text: '#334155',
      muted: '#64748B',
      panel: '#F8FAFC',
    };
  }

  if (template === 'classic') {
    return {
      accent: themeColor,
      border: '#CBD5E1',
      heading: '#111827',
      text: '#374151',
      muted: '#6B7280',
      panel: '#FFFFFF',
    };
  }

  if (template === 'minimal') {
    return {
      accent: themeColor,
      border: '#E5E7EB',
      heading: '#0F172A',
      text: '#475569',
      muted: '#94A3B8',
      panel: '#FFFFFF',
    };
  }

  return {
    accent: themeColor,
    border: '#E5E7EB',
    heading: '#111827',
    text: '#475569',
    muted: '#94A3B8',
    panel: '#F8FAFC',
  };
};

const trimForOnePage = (formData, exportMode) => {
  if (exportMode !== 'onePage') return formData;

  return {
    ...formData,
    personal: {
      ...formData.personal,
      summary: clampText(formData.personal.summary, 260),
    },
    experience: formData.experience.slice(0, 3).map((item) => ({
      ...item,
      description: clampText(item.description, 220),
    })),
    projects: formData.projects.slice(0, 3).map((item) => ({
      ...item,
      summary: clampText(item.summary, 180),
      responsibilities: clampText(item.responsibilities, 120),
      achievements: clampText(item.achievements, 120),
    })),
    certifications: formData.certifications.slice(0, 3),
    achievements: formData.achievements.slice(0, 3).map((item) => ({
      ...item,
      description: clampText(item.description, 140),
    })),
    references: formData.references.slice(0, 2),
  };
};

export const generateCVPDF = (rawFormData, options = {}) => {
  const {
    themeColor = '#2563eb',
    template = 'modern',
    fontFamily = 'Poppins',
    headingFontSize = 14,
    bodyFontSize = 11,
    pageSize = 'a4',
    sectionOrder = [],
    sectionVisibility = {},
    exportMode = 'detailed',
    fileName = 'Resume',
  } = options;

  const formData = trimForOnePage(rawFormData, exportMode);
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: pageSize || 'a4',
  });

  const pdfFont = getPdfFont(fontFamily);
  const palette = getTemplatePalette(template, themeColor);
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 15;
  let cursorY = 18;

  const socialLinks = SOCIAL_LINK_FIELDS.filter(({ key }) => formData.personal[key]).map(({ label, key }) => `${label}: ${formData.personal[key]}`);
  const orderedSections = getVisibleOrderedSections(formData, { sectionOrder, sectionVisibility });

  doc.setFillColor(palette.panel);
  if (template === 'creative') {
    doc.rect(0, 0, pageWidth, 42, 'F');
  }

  doc.setFont(pdfFont, 'bold');
  doc.setTextColor(palette.heading);
  doc.setFontSize(28);
  doc.text(formData.personal.fullName || 'Resume', marginX, cursorY);

  cursorY += 8;
  doc.setFont(pdfFont, 'bold');
  doc.setTextColor(palette.accent);
  doc.setFontSize(11);
  doc.text((formData.personal.jobTitle || 'Target Role').toUpperCase(), marginX, cursorY);

  cursorY += 8;
  doc.setFont(pdfFont, 'normal');
  doc.setTextColor(palette.text);
  doc.setFontSize(9);
  const contactRow = [
    formData.personal.email,
    formData.personal.phone,
    formData.personal.location,
    ...socialLinks.slice(0, 2),
  ].filter(Boolean).join('  |  ');
  doc.text(contactRow, marginX, cursorY);

  if (formData.personal.includePhoto && formData.personal.profilePhoto) {
    try {
      doc.addImage(formData.personal.profilePhoto, 'JPEG', pageWidth - 45, 12, 24, 24, undefined, 'FAST');
    } catch (error) {
      console.error('Profile photo export failed', error);
    }
  }

  cursorY += 8;
  doc.setDrawColor(palette.border);
  doc.line(marginX, cursorY, pageWidth - marginX, cursorY);
  cursorY += 8;

  const addSectionHeading = (title) => {
    if (cursorY > pageHeight - 25) {
      doc.addPage();
      cursorY = 20;
    }
    doc.setFont(pdfFont, 'bold');
    doc.setFontSize(headingFontSize);
    doc.setTextColor(palette.heading);
    doc.text(title.toUpperCase(), marginX, cursorY);
    cursorY += 2;
    doc.setDrawColor(palette.accent);
    doc.setLineWidth(0.4);
    doc.line(marginX, cursorY, pageWidth - marginX, cursorY);
    cursorY += 7;
  };

  const addParagraph = (text, extraSpacing = 4) => {
    if (!text) return;
    doc.setFont(pdfFont, 'normal');
    doc.setFontSize(bodyFontSize);
    doc.setTextColor(palette.text);
    const lines = doc.splitTextToSize(text, pageWidth - (marginX * 2));
    doc.text(lines, marginX, cursorY);
    cursorY += (lines.length * (bodyFontSize * 0.55)) + extraSpacing;
  };

  const addLabelValue = (label, value, rightValue) => {
    doc.setFont(pdfFont, 'bold');
    doc.setFontSize(bodyFontSize + 0.5);
    doc.setTextColor(palette.heading);
    doc.text(label, marginX, cursorY);
    if (rightValue) {
      doc.setFont(pdfFont, 'bold');
      doc.setFontSize(9);
      doc.setTextColor(palette.muted);
      doc.text(rightValue, pageWidth - marginX, cursorY, { align: 'right' });
    }
    cursorY += 4.5;
    if (value) {
      doc.setFont(pdfFont, 'normal');
      doc.setFontSize(bodyFontSize);
      doc.setTextColor(palette.text);
      const lines = doc.splitTextToSize(value, pageWidth - (marginX * 2));
      doc.text(lines, marginX, cursorY);
      cursorY += (lines.length * (bodyFontSize * 0.55)) + 3.5;
    } else {
      cursorY += 2;
    }
  };

  const addSkillList = (title, entries) => {
    if (entries.length === 0) return;
    doc.setFont(pdfFont, 'bold');
    doc.setFontSize(9);
    doc.setTextColor(palette.accent);
    doc.text(title.toUpperCase(), marginX, cursorY);
    cursorY += 4;
    doc.setFont(pdfFont, 'normal');
    doc.setFontSize(bodyFontSize);
    doc.setTextColor(palette.text);
    const lines = doc.splitTextToSize(entries.map((entry) => `${entry.label}${entry.level ? ` - ${entry.level}` : ''}`).join(', '), pageWidth - (marginX * 2));
    doc.text(lines, marginX, cursorY);
    cursorY += (lines.length * (bodyFontSize * 0.55)) + 4;
  };

  orderedSections.forEach((sectionId) => {
    if (sectionId === 'summary' && formData.personal.summary) {
      addSectionHeading('Summary');
      addParagraph(formData.personal.summary, 2);
      return;
    }

    if (sectionId === 'education' && formData.education.some((item) => item.school)) {
      addSectionHeading('Education');
      formData.education.forEach((item) => {
        if (!item.school) return;
        addLabelValue(
          `${item.degree}${item.school ? ` · ${item.school}` : ''}`,
          item.description,
          `${item.startYear}${item.endYear ? ` - ${item.endYear}` : ''}`
        );
      });
      return;
    }

    if (sectionId === 'experience' && formData.experience.some((item) => item.title)) {
      addSectionHeading('Experience');
      formData.experience.forEach((item) => {
        if (!item.title) return;
        const dateLabel = `${item.startDate}${item.currentlyWorking ? ' - Present' : item.endDate ? ` - ${item.endDate}` : ''}`;
        addLabelValue(`${item.title}${item.company ? ` · ${item.company}` : ''}`, item.description, dateLabel);
      });
      return;
    }

    if (sectionId === 'skills') {
      const technical = parseLeveledEntries(formData.skills.technical);
      const soft = parseLeveledEntries(formData.skills.soft);
      const languages = parseLeveledEntries(formData.skills.languages);
      if (technical.length || soft.length || languages.length) {
        addSectionHeading('Skills');
        addSkillList('Technical', technical);
        addSkillList('Soft Skills', soft);
        addSkillList('Languages', languages);
      }
      return;
    }

    if (sectionId === 'projects' && formData.projects.some((item) => item.title)) {
      addSectionHeading('Projects');
      formData.projects.forEach((item) => {
        if (!item.title) return;
        const context = [item.role, item.organization].filter(Boolean).join(' @ ');
        const detail = [item.summary, item.responsibilities, item.achievements].filter(Boolean).join(' ');
        addLabelValue(item.title, `${context ? `${context}. ` : ''}${detail}`, `${item.startDate}${item.currentlyWorking ? ' - Present' : item.endDate ? ` - ${item.endDate}` : ''}`);
      });
      return;
    }

    if (sectionId === 'certifications' && formData.certifications.some((item) => item.title)) {
      addSectionHeading('Certifications');
      formData.certifications.forEach((item) => {
        if (!item.title) return;
        addLabelValue(item.title, [item.organization, item.credentialId, item.url].filter(Boolean).join(' · '), `${item.issueDate}${item.expiryDate ? ` - ${item.expiryDate}` : ''}`);
      });
      return;
    }

    if (sectionId === 'achievements' && formData.achievements.some((item) => item.title)) {
      addSectionHeading('Achievements');
      formData.achievements.forEach((item) => {
        if (!item.title) return;
        addLabelValue(item.title, [item.category, item.organization, item.description, item.result].filter(Boolean).join(' · '), item.date);
      });
      return;
    }

    if (sectionId === 'references' && formData.references.some((item) => item.name)) {
      addSectionHeading('References');
      formData.references.forEach((item) => {
        if (!item.name) return;
        addLabelValue(item.name, `${item.position}${item.company ? ` · ${item.company}` : ''}${item.contact ? ` · ${item.contact}` : ''}`);
      });
    }
  });

  doc.save(`${fileName}.pdf`);
};

