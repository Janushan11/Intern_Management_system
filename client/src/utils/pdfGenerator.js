import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export const generateDashboardPDF = (stats, pending, issues) => {
    const doc = new jsPDF();

    // Header
    doc.setFontSize(22);
    doc.setTextColor(13, 148, 136); // Teal
    doc.text('SKILL NEST: ADMIN PERFORMANCE REPORT', 14, 22);

    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 30);
    doc.text('Confidential Administrative Document', 14, 35);

    // Summary Section
    doc.setFontSize(14);
    doc.setTextColor(0);
    doc.text('Executive Summary', 14, 50);

    const summaryData = stats.map(s => [s.label, s.value, s.trend]);

    autoTable(doc, {
        startY: 55,
        head: [['Metric', 'Current Value', 'Trend/Status']],
        body: summaryData,
        theme: 'grid',
        headStyles: { fillStyle: [13, 148, 136] }
    });

    // Pending Items
    if (pending && pending.length > 0) {
        doc.setFontSize(14);
        doc.text('Pending Approvals', 14, doc.lastAutoTable.finalY + 15);

        const pendingData = pending.map(p => [p.id, p.title, p.company, p.date]);
        autoTable(doc, {
            startY: doc.lastAutoTable.finalY + 20,
            head: [['ID', 'Title', 'Company', 'Submitted']],
            body: pendingData,
            theme: 'striped'
        });
    }

    doc.save('SkillNest_Dashboard_Report.pdf');
};

export const generateUserReportPDF = (users) => {
    const doc = new jsPDF();

    // Header
    doc.setFontSize(22);
    doc.setTextColor(13, 148, 136);
    doc.text('USER DIRECTORY: SKILL NEST', 14, 22);

    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Total Records: ${users.length}`, 14, 30);
    doc.text(`Export Date: ${new Date().toLocaleDateString()}`, 14, 35);

    if (users.length === 0) {
        doc.setFontSize(12);
        doc.setTextColor(75, 85, 99);
        doc.text('No users found for the current filters.', 14, 48);
    } else {
        const tableData = users.map(u => [u.id, u.name, u.role, u.email, u.status]);

        autoTable(doc, {
            startY: 45,
            head: [['ID', 'Name', 'Role', 'Email', 'Status']],
            body: tableData,
            theme: 'striped',
            headStyles: { fillStyle: [13, 148, 136] }
        });
    }

    doc.save('SkillNest_User_Records.pdf');
};

export const generateApplicationPDF = (apps) => {
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text('APPLICATION TRACKING LOG', 14, 22);

    doc.save('SkillNest_Applications_Report.pdf');
};
