import jsPDF from 'jspdf';
import 'jspdf-autotable';

export const generateCVPDF = (formData, themeColor = '#0d9488') => {
    const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
    });

    // --- COLOR PALETTE (V2 PROFESSIONAL) ---
    const colorPrimary = '#111827'; // Darkest
    const colorSecondary = '#374151'; // Main text
    const colorAccent = themeColor; // Dynamic Accent
    const colorMuted = '#9CA3AF'; // Light text
    const colorBorder = '#E5E7EB'; // Divider
    const colorSidebarBg = '#F8FAFC'; // Very light sidebar tint

    // --- LAYOUT CONSTANTS ---
    const sidebarWidth = 65;
    const paddingX = 15;
    const sidebarPadding = 10;
    const mainX = sidebarWidth + paddingX;
    const pageWidth = 210;
    const mainWidth = pageWidth - mainX - paddingX;

    // --- PAGE BACKGROUND ---
    doc.setFillColor(255, 255, 255);
    doc.rect(0, 0, 210, 297, 'F');

    // --- SIDEBAR TINT & DIVIDER ---
    doc.setFillColor(248, 250, 252); // F8FAFC
    doc.rect(0, 0, sidebarWidth, 297, 'F');
    doc.setDrawColor(229, 231, 235); // E5E7EB
    doc.setLineWidth(0.2);
    doc.line(sidebarWidth, 0, sidebarWidth, 297);

    // --- TOP HEADER SECTION ---
    let headerY = 20;
    doc.setTextColor(colorPrimary);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(28);
    doc.text(formData.personal.fullName || 'IDENTITY NODE', paddingX, headerY);

    headerY += 8;
    doc.setTextColor(colorAccent);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text((formData.personal.jobTitle || 'CORE DESIGNATION').toUpperCase(), paddingX, headerY);

    headerY += 8;
    doc.setTextColor(colorSecondary);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);

    // Contact Info Row
    const contactInfo = [
        formData.personal.email,
        formData.personal.phone,
        formData.personal.location,
        formData.personal.linkedin ? formData.personal.linkedin.replace('linkedin.com/in/', '') : null
    ].filter(Boolean).join('  |  ');

    doc.text(contactInfo, paddingX, headerY);

    // Profile Photo if Included
    if (formData.personal.includePhoto && formData.personal.profilePhoto) {
        try {
            doc.setFillColor(255, 255, 255);
            doc.setDrawColor(255, 255, 255);
            doc.roundedRect(160, 15, 35, 35, 3, 3, 'FD');
            doc.addImage(formData.personal.profilePhoto, 'JPEG', 160, 15, 35, 35, undefined, 'FAST');
        } catch (e) {
            console.error('Photo Error:', e);
        }
    }

    headerY += 15;
    let sidebarY = headerY;
    let mainY = headerY;

    // --- SIDEBAR HELPERS ---
    const addSidebarHeading = (title) => {
        doc.setTextColor(colorPrimary);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.text(title.toUpperCase(), sidebarPadding, sidebarY);
        sidebarY += 2;
        doc.setDrawColor(colorAccent);
        doc.setLineWidth(0.5);
        doc.line(sidebarPadding, sidebarY, sidebarPadding + 5, sidebarY);
        sidebarY += 6;
    };

    // --- MAIN HELPERS ---
    const addMainHeading = (title) => {
        doc.setTextColor(colorPrimary);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(13);
        doc.text(title.toUpperCase(), mainX, mainY);
        mainY += 2;
        doc.setDrawColor(colorBorder);
        doc.setLineWidth(0.2);
        doc.line(mainX, mainY, mainX + mainWidth, mainY);
        mainY += 8;
    };

    // --- SIDEBAR CONTENT ---

    // About Me
    if (formData.personal.summary) {
        addSidebarHeading('About Me');
        doc.setTextColor(colorSecondary);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        const summary = doc.splitTextToSize(formData.personal.summary, sidebarWidth - (sidebarPadding * 2));
        doc.text(summary, sidebarPadding, sidebarY);
        sidebarY += (summary.length * 4.5) + 10;
    }

    // Skills
    if (formData.skills.technical || formData.skills.soft) {
        addSidebarHeading('Expertise');
        doc.setFontSize(8.5);
        const allSkills = (formData.skills.technical + ',' + formData.skills.soft).split(',');
        allSkills.forEach(skill => {
            if (skill.trim() && sidebarY < 280) {
                doc.setTextColor(colorPrimary);
                doc.setFont('helvetica', 'bold');
                doc.text(skill.trim().toUpperCase(), sidebarPadding, sidebarY);
                sidebarY += 4.5;
            }
        });
        sidebarY += 8;
    }

    // Certs
    if (formData.certifications.some(c => c.title)) {
        addSidebarHeading('Credentials');
        formData.certifications.forEach(cert => {
            if (cert.title && sidebarY < 280) {
                doc.setTextColor(colorPrimary);
                doc.setFont('helvetica', 'bold');
                doc.setFontSize(8.5);
                doc.text(cert.title.toUpperCase(), sidebarPadding, sidebarY);
                sidebarY += 4;
                doc.setTextColor(colorAccent);
                doc.setFont('helvetica', 'normal');
                doc.setFontSize(8);
                doc.text(cert.organization, sidebarPadding, sidebarY);
                sidebarY += 8;
            }
        });
    }

    // References
    if (formData.references.some(r => r.name)) {
        addSidebarHeading('References');
        formData.references.forEach(ref => {
            if (ref.name && sidebarY < 280) {
                doc.setTextColor(colorPrimary);
                doc.setFont('helvetica', 'bold');
                doc.setFontSize(9);
                doc.text(ref.name.toUpperCase(), sidebarPadding, sidebarY);
                sidebarY += 4;
                doc.setTextColor(colorSecondary);
                doc.setFont('helvetica', 'normal');
                doc.setFontSize(8);
                doc.text(`${ref.position} @ ${ref.company}`, sidebarPadding, sidebarY);
                sidebarY += 3.5;
                doc.setTextColor(colorAccent);
                doc.text(ref.contact, sidebarPadding, sidebarY);
                sidebarY += 8;
            }
        });
    }

    // --- MAIN CONTENT ---

    // Experience
    if (formData.experience.some(e => e.title)) {
        addMainHeading('Work Experience');
        formData.experience.forEach(exp => {
            if (exp.title) {
                doc.setTextColor(colorPrimary);
                doc.setFont('helvetica', 'bold');
                doc.setFontSize(11);
                doc.text(exp.title.toUpperCase(), mainX, mainY);

                doc.setTextColor(colorMuted);
                doc.setFontSize(9);
                doc.text(exp.startDate.toUpperCase(), mainX + mainWidth, mainY, { align: 'right' });

                mainY += 5;
                doc.setTextColor(colorAccent);
                doc.setFont('helvetica', 'bold');
                doc.text(exp.company.toUpperCase(), mainX, mainY);

                mainY += 6;
                doc.setTextColor(colorSecondary);
                doc.setFont('helvetica', 'normal');
                doc.setFontSize(9.5);
                const desc = doc.splitTextToSize(exp.description, mainWidth);
                doc.text(desc, mainX, mainY);
                mainY += (desc.length * 5) + 8;
            }
        });
    }

    // Education
    if (formData.education.some(e => e.school)) {
        addMainHeading('Academic History');
        formData.education.forEach(edu => {
            if (edu.school) {
                doc.setTextColor(colorPrimary);
                doc.setFont('helvetica', 'bold');
                doc.setFontSize(11);
                doc.text(edu.school.toUpperCase(), mainX, mainY);

                doc.setTextColor(colorMuted);
                doc.setFontSize(9);
                doc.text(edu.startYear, mainX + mainWidth, mainY, { align: 'right' });

                mainY += 5;
                doc.setTextColor(colorAccent);
                doc.text(edu.degree.toUpperCase(), mainX, mainY);
                mainY += 10;
            }
        });
    }

    // Projects
    if (formData.projects.some(p => p.title)) {
        addMainHeading('Key Projects');
        formData.projects.forEach(proj => {
            if (proj.title) {
                doc.setTextColor(colorPrimary);
                doc.setFont('helvetica', 'bold');
                doc.setFontSize(11);
                doc.text(proj.title.toUpperCase(), mainX, mainY);

                doc.setTextColor(colorMuted);
                doc.setFontSize(9);
                doc.text(proj.startDate.toUpperCase(), mainX + mainWidth, mainY, { align: 'right' });

                mainY += 5;
                doc.setTextColor(colorAccent);
                doc.text(`${proj.role} @ ${proj.organization}`.toUpperCase(), mainX, mainY);

                mainY += 6;
                doc.setTextColor(colorSecondary);
                doc.setFont('helvetica', 'normal');
                doc.setFontSize(9.5);
                const pdesc = doc.splitTextToSize(proj.summary, mainWidth);
                doc.text(pdesc, mainX, mainY);
                mainY += (pdesc.length * 5) + 8;
            }
        });
    }

    // Awards
    if (formData.achievements.some(a => a.title)) {
        addMainHeading('Honors & Awards');
        formData.achievements.forEach(award => {
            if (award.title) {
                doc.setTextColor(colorPrimary);
                doc.setFont('helvetica', 'bold');
                doc.setFontSize(10);
                doc.text(award.title.toUpperCase(), mainX, mainY);

                doc.setTextColor(colorMuted);
                doc.setFontSize(9);
                doc.text(award.date.toUpperCase(), mainX + mainWidth, mainY, { align: 'right' });

                mainY += 5;
                doc.setTextColor(colorAccent);
                doc.text(award.organization.toUpperCase(), mainX, mainY);
                mainY += 8;
            }
        });
    }

    doc.save(`${formData.personal.fullName || 'RecruitReady'}_CV.pdf`);
};
