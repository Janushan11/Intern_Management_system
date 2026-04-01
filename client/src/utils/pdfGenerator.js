import jsPDF from 'jspdf';
import 'jspdf-autotable';

export const generateDashboardPDF = (stats, approvals, issues) => {
    const doc = new jsPDF();
    
    // Title
    doc.setFontSize(22);
    doc.setTextColor('#0F172A');
    doc.text('Skill Nest System Report', 14, 20);
    
    doc.setFontSize(10);
    doc.setTextColor('#64748B');
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 28);

    // Stats Section
    doc.setFontSize(14);
    doc.setTextColor('#0F172A');
    doc.text('Key Metrics', 14, 40);
    
    const statsData = stats.map(s => [s.label, s.value, s.trend]);
    doc.autoTable({
        startY: 45,
        head: [['Metric', 'Value', 'Trend']],
        body: statsData,
        theme: 'striped',
        headStyles: { fillColor: '#0F172A' }
    });

    // Approvals Section
    let finalY = doc.lastAutoTable.finalY + 15;
    doc.text('Pending Approvals', 14, finalY);
    
    const approvalsData = approvals.map(a => [a.title, a.company, a.date]);
    doc.autoTable({
        startY: finalY + 5,
        head: [['Position', 'Company', 'Date']],
        body: approvalsData,
        theme: 'grid',
        headStyles: { fillColor: '#14B8A6' }
    });

    // Issues Section
    finalY = doc.lastAutoTable.finalY + 15;
    doc.text('Critical System Issues', 14, finalY);
    
    const issuesData = issues.map(i => [i.type, i.detail, i.status]);
    doc.autoTable({
        startY: finalY + 5,
        head: [['Type', 'Detail', 'Status']],
        body: issuesData,
        theme: 'grid',
        headStyles: { fillColor: '#EF4444' }
    });

    doc.save('Skill_Nest_Dashboard_Report.pdf');
};

export const generateUserReportPDF = (users) => {
    const doc = new jsPDF();
    
    doc.setFontSize(22);
    doc.setTextColor('#0F172A');
    doc.text('Skill Nest User Registry', 14, 20);
    
    doc.setFontSize(10);
    doc.setTextColor('#64748B');
    doc.text(`Total Users: ${users.length} | Generated: ${new Date().toLocaleString()}`, 14, 28);

    const tableData = users.map(u => [u.name, u.email, u.role, u.org, u.status]);
    doc.autoTable({
        startY: 35,
        head: [['Name', 'Email', 'Role', 'Organization', 'Status']],
        body: tableData,
        theme: 'striped',
        headStyles: { fillColor: '#14B8A6' }
    });

    doc.save('Skill_Nest_User_Registry.pdf');
};

