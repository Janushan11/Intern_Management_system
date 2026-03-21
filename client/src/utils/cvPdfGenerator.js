import jsPDF from 'jspdf';
import 'jspdf-autotable';

export const generateCVPDF = (formData, themeColor = '#0d9488') => {
    const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
    });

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
};
