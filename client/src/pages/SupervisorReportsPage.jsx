import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { 
  FileText, 
  Download, 
  Search, 
  Filter, 
  Calendar, 
  ChevronDown, 
  Eye,
  CheckCircle,
  Clock,
  XCircle,
  TrendingUp,
  Users,
  FileCheck
} from 'lucide-react';

const SupervisorReports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterDate, setFilterDate] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  // Fetch real submission reports from localStorage
  useEffect(() => {
    const fetchReports = () => {
      try {
        // One-time migration: clear submissions that have no intern identity
        const savedSubmissions = localStorage.getItem('submissionsReports');
        if (savedSubmissions) {
          const subs = JSON.parse(savedSubmissions);
          const hasStaleData = subs.some(s => !s.internName || s.internName === 'Unknown Intern' || s.internName === 'Intern (name not recorded)');
          if (hasStaleData) {
            localStorage.removeItem('submissionsReports');
            setReports([]);
            return; // Exit early, will be called again by storage event
          }
        }
        
        // Get all submissions from localStorage
        const freshSubmissions = localStorage.getItem('submissionsReports');
        if (freshSubmissions) {
          const submissions = JSON.parse(freshSubmissions);
          
          // Transform submissions to match supervisor reports format
          const reports = submissions.map((submission, index) => {
            // Handle existing submissions with missing intern data
            let internName = submission.internName || submission.userName || submission.name;
            let internEmail = submission.internEmail || submission.email;
            
            // If intern data is missing, mark it clearly as a data gap
            if (!internName || internName === 'Unknown Intern') {
              internName = 'Intern (name not recorded)';
            }
            if (!internEmail) {
              internEmail = 'Email not recorded';
            }
            
            return {
              id: submission.id,
              internName: internName,
              internEmail: internEmail,
              reportName: submission.reportName,
              submissionDate: submission.date,
              status: submission.status,
              reviewedBy: submission.reviewedBy,
              reviewedAt: submission.reviewedAt,
              documentName: submission.documentName,
              documentType: submission.documentType,
              tasks: submission.tasks,
              summary: submission.summary,
              supervisorFeedback: submission.supervisorFeedback,
              document: submission.document // Keep document data for viewing/downloading
            };
          });
          
          setReports(reports);
        } else {
          setReports([]);
        }
      } catch (error) {
        console.error('Error fetching reports:', error);
        setReports([]);
      } finally {
        setLoading(false);
      }
    };

    fetchReports();

    // Listen for storage changes
    const handleStorageChange = () => {
      fetchReports();
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('storage-updated', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('storage-updated', handleStorageChange);
    };
  }, []);

  // Helper function to highlight search term
  const highlightText = (text, searchTerm) => {
    if (!searchTerm || !text) return text;
    
    const parts = text.split(new RegExp(`(${searchTerm})`, 'gi'));
    return parts.map((part, index) => 
      part.toLowerCase() === searchTerm.toLowerCase() ? 
        <span key={index} className="bg-yellow-200 font-semibold">{part}</span> : 
        part
    );
  };

  // Helper function to get status colors
  const getStatusColor = (status) => {
    switch (status) {
      case 'approved':
        return { bg: '#D1FAE5', color: '#065F46', icon: CheckCircle };
      case 'pending':
        return { bg: '#FEF3C7', color: '#D97706', icon: Clock };
      case 'rejected':
        return { bg: '#FEE2E2', color: '#DC2626', icon: XCircle };
      default:
        return { bg: '#F3F4F6', color: '#6B7280', icon: FileText };
    }
  };

  const filteredReports = reports.filter(report => {
    const searchLower = searchTerm.toLowerCase().trim();
    const matchesSearch = !searchTerm || 
      report.internName?.toLowerCase().includes(searchLower) ||
      report.reportName?.toLowerCase().includes(searchLower) ||
      report.internEmail?.toLowerCase().includes(searchLower) ||
      report.documentName?.toLowerCase().includes(searchLower) ||
      report.status?.toLowerCase().includes(searchLower) ||
      report.reviewedBy?.toLowerCase().includes(searchLower) ||
      report.supervisorFeedback?.toLowerCase().includes(searchLower) ||
      report.submissionDate?.includes(searchLower);
    
    const matchesStatus = filterStatus === 'all' || report.status === filterStatus;
    const matchesDate = !filterDate || report.submissionDate === filterDate;
    
    return matchesSearch && matchesStatus && matchesDate;
  });

  const handleViewDocument = (report) => {
    if (report.document) {
      try {
        let fileURL;
        
        // Handle base64 stored files
        if (typeof report.document === 'object' && report.document.data) {
          // Create blob from base64 data
          const base64Data = report.document.data.split(',')[1]; // Remove data URL prefix
          const byteCharacters = atob(base64Data);
          const byteNumbers = new Array(byteCharacters.length);
          for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i);
          }
          const byteArray = new Uint8Array(byteNumbers);
          const blob = new Blob([byteArray], { type: report.document.type });
          fileURL = URL.createObjectURL(blob);
        } else if (report.document instanceof File) {
          // Handle direct File objects (for current session)
          fileURL = URL.createObjectURL(report.document);
        } else {
          console.error('Invalid document format');
          return;
        }
        
        // Open the file in a new window
        if (report.documentType === 'application/pdf') {
          window.open(fileURL, '_blank');
        } else if (report.documentType.startsWith('image/')) {
          window.open(fileURL, '_blank');
        } else {
          // For other file types, download the file
          const a = document.createElement('a');
          a.href = fileURL;
          a.download = report.documentName || 'document';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
        }
        
        // Clean up the object URL after a delay
        setTimeout(() => URL.revokeObjectURL(fileURL), 1000);
      } catch (error) {
        console.error('Error viewing document:', error);
        alert('Failed to view document. Please try again.');
      }
    }
  };

  const handleDownloadDocument = (report) => {
    if (report.document) {
      try {
        let fileURL;
        
        // Handle base64 stored files
        if (typeof report.document === 'object' && report.document.data) {
          // Create blob from base64 data
          const base64Data = report.document.data.split(',')[1]; // Remove data URL prefix
          const byteCharacters = atob(base64Data);
          const byteNumbers = new Array(byteCharacters.length);
          for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i);
          }
          const byteArray = new Uint8Array(byteNumbers);
          const blob = new Blob([byteArray], { type: report.document.type });
          fileURL = URL.createObjectURL(blob);
        } else if (report.document instanceof File) {
          // Handle direct File objects (for current session)
          fileURL = URL.createObjectURL(report.document);
        } else {
          console.error('Invalid document format');
          return;
        }
        
        // Download the file
        const a = document.createElement('a');
        a.href = fileURL;
        a.download = report.documentName || 'document';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        
        // Clean up the object URL after a delay
        setTimeout(() => URL.revokeObjectURL(fileURL), 1000);
      } catch (error) {
        console.error('Error downloading document:', error);
        alert('Failed to download document. Please try again.');
      }
    }
  };

  const handleApprove = (reportId) => {
    // Create custom confirm dialog
    const dialog = document.createElement('div');
    dialog.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    `;
    
    const dialogContent = document.createElement('div');
    dialogContent.style.cssText = `
      background: white;
      padding: 24px;
      border-radius: 12px;
      box-shadow: 0 20px 25px rgba(0, 0, 0, 0.15);
      max-width: 400px;
      width: 90%;
    `;
    
    dialogContent.innerHTML = `
      <h3 style="margin: 0 0 16px 0; color: #1f2937; font-size: 18px; font-weight: 600;">Approve Report</h3>
      <p style="margin: 0 0 16px 0; color: #6b7280; line-height: 1.5;">Are you sure you want to approve this report?</p>
      <div style="margin: 0 0 20px 0;">
        <label style="display: block; margin: 0 0 8px 0; color: #374151; font-weight: 500; font-size: 14px;">Optional Feedback:</label>
        <textarea id="approve-feedback" style="width: 100%; min-height: 80px; padding: 8px; border: 1px solid #d1d5db; border-radius: 6px; font-size: 14px; resize: vertical;" placeholder="Add any feedback for the intern..."></textarea>
      </div>
      <div style="display: flex; gap: 12px; justify-content: flex-end; margin-top: 24px;">
        <button id="cancel-approve" style="padding: 8px 16px; border: 1px solid #d1d5db; border-radius: 6px; background: white; color: #6b7280; cursor: pointer; font-size: 14px; font-weight: 500;">Cancel</button>
        <button id="confirm-approve" style="padding: 8px 16px; border: none; border-radius: 6px; background: #10b981; color: white; cursor: pointer; font-size: 14px; font-weight: 500;">Approve Report</button>
      </div>
    `;
    
    dialog.appendChild(dialogContent);
    document.body.appendChild(dialog);
    
    // Handle button clicks
    const handleCancel = () => {
      document.body.removeChild(dialog);
    };
    
    const handleConfirm = () => {
      const feedback = document.getElementById('approve-feedback').value.trim();
      document.body.removeChild(dialog);
      
      // Approve submission and save to localStorage
      try {
        const savedSubmissions = localStorage.getItem('submissionsReports');
        if (savedSubmissions) {
          const submissions = JSON.parse(savedSubmissions);
          const updatedSubmissions = submissions.map(submission => 
            submission.id === reportId 
              ? { 
                  ...submission, 
                  status: 'approved', 
                  reviewedBy: 'Current Supervisor', 
                  reviewedAt: new Date().toISOString(),
                  supervisorFeedback: feedback || null
                }
              : submission
          );
          
          localStorage.setItem('submissionsReports', JSON.stringify(updatedSubmissions));
          setReports(prev => prev.map(report => 
            report.id === reportId 
              ? { ...report, status: 'approved', reviewedBy: 'Current Supervisor', reviewedAt: new Date().toISOString(), supervisorFeedback: feedback || null }
              : report
          ));
          window.dispatchEvent(new Event('storage-updated'));
        }
      } catch (error) {
        console.error('Error approving report:', error);
        alert('Failed to approve report. Please try again.');
      }
    };
    
    document.getElementById('cancel-approve').addEventListener('click', handleCancel);
    document.getElementById('confirm-approve').addEventListener('click', handleConfirm);
    
    // Close on escape key
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        handleCancel();
      }
    };
    document.addEventListener('keydown', handleEscape);
    
    // Close on background click
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) {
        handleCancel();
      }
    });
  };

  const handleReject = (reportId) => {
    // Create custom confirm dialog
    const dialog = document.createElement('div');
    dialog.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    `;
    
    const dialogContent = document.createElement('div');
    dialogContent.style.cssText = `
      background: white;
      padding: 24px;
      border-radius: 12px;
      box-shadow: 0 20px 25px rgba(0, 0, 0, 0.15);
      max-width: 400px;
      width: 90%;
    `;
    
    dialogContent.innerHTML = `
      <h3 style="margin: 0 0 16px 0; color: #dc2626; font-size: 18px; font-weight: 600;">Reject Report</h3>
      <p style="margin: 0 0 16px 0; color: #6b7280; line-height: 1.5;">Please provide feedback for rejection. This is required and will be shared with the intern.</p>
      <div style="margin: 0 0 20px 0;">
        <label style="display: block; margin: 0 0 8px 0; color: #374151; font-weight: 500; font-size: 14px;">Rejection Feedback <span style="color: #dc2626;">*</span></label>
        <textarea id="reject-feedback" style="width: 100%; min-height: 100px; padding: 8px; border: 1px solid #d1d5db; border-radius: 6px; font-size: 14px; resize: vertical;" placeholder="Explain why this report is being rejected..." required></textarea>
      </div>
      <div style="display: flex; gap: 12px; justify-content: flex-end; margin-top: 24px;">
        <button id="cancel-reject" style="padding: 8px 16px; border: 1px solid #d1d5db; border-radius: 6px; background: white; color: #6b7280; cursor: pointer; font-size: 14px; font-weight: 500;">Cancel</button>
        <button id="confirm-reject" style="padding: 8px 16px; border: none; border-radius: 6px; background: #dc2626; color: white; cursor: pointer; font-size: 14px; font-weight: 500;">Reject Report</button>
      </div>
    `;
    
    dialog.appendChild(dialogContent);
    document.body.appendChild(dialog);
    
    // Handle button clicks
    const handleCancel = () => {
      document.body.removeChild(dialog);
    };
    
    const handleConfirm = () => {
      const feedback = document.getElementById('reject-feedback').value.trim();
      if (!feedback) {
        alert('Rejection feedback is required.');
        return;
      }
      
      document.body.removeChild(dialog);
      
      // Reject submission and save to localStorage
      try {
        const savedSubmissions = localStorage.getItem('submissionsReports');
        if (savedSubmissions) {
          const submissions = JSON.parse(savedSubmissions);
          const updatedSubmissions = submissions.map(submission => 
            submission.id === reportId 
              ? { 
                  ...submission, 
                  status: 'rejected', 
                  reviewedBy: 'Current Supervisor', 
                  reviewedAt: new Date().toISOString(),
                  supervisorFeedback: feedback
                }
              : submission
          );
          
          localStorage.setItem('submissionsReports', JSON.stringify(updatedSubmissions));
          setReports(prev => prev.map(report => 
            report.id === reportId 
              ? { ...report, status: 'rejected', reviewedBy: 'Current Supervisor', reviewedAt: new Date().toISOString(), supervisorFeedback: feedback }
              : report
          ));
          window.dispatchEvent(new Event('storage-updated'));
        }
      } catch (error) {
        console.error('Error rejecting report:', error);
        alert('Failed to reject report. Please try again.');
      }
    };
    
    document.getElementById('cancel-reject').addEventListener('click', handleCancel);
    document.getElementById('confirm-reject').addEventListener('click', handleConfirm);
    
    // Close on escape key
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        handleCancel();
      }
    };
    document.addEventListener('keydown', handleEscape);
    
    // Close on background click
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) {
        handleCancel();
      }
    });
  };

  const stats = {
    total: reports.length,
    pending: reports.filter(r => r.status === 'pending').length,
    approved: reports.filter(r => r.status === 'approved').length,
    rejected: reports.filter(r => r.status === 'rejected').length
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-50 to-blue-50 rounded-xl p-6 border border-indigo-100">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-indigo-600 rounded-xl shadow-lg">
            <FileCheck className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-1">Reports Dashboard</h1>
            <p className="text-gray-600 font-medium">Review and manage intern submissions and reports</p>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-white border-0 shadow-xl hover:shadow-2xl transition-shadow duration-300">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-500 rounded-xl shadow-lg">
                <FileText className="h-6 w-6 text-white" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Total Reports</p>
                <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white border-0 shadow-xl hover:shadow-2xl transition-shadow duration-300">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-amber-500 rounded-xl shadow-lg">
                <Clock className="h-6 w-6 text-white" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Pending</p>
                <p className="text-3xl font-bold text-gray-900">{stats.pending}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white border-0 shadow-xl hover:shadow-2xl transition-shadow duration-300">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-emerald-500 rounded-xl shadow-lg">
                <CheckCircle className="h-6 w-6 text-white" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Approved</p>
                <p className="text-3xl font-bold text-gray-900">{stats.approved}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white border-0 shadow-xl hover:shadow-2xl transition-shadow duration-300">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-rose-500 rounded-xl shadow-lg">
                <XCircle className="h-6 w-6 text-white" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-600 uppercase tracking-wide">Rejected</p>
                <p className="text-3xl font-bold text-gray-900">{stats.rejected}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 max-w-md">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-500" />
                <input
                  type="text"
                  placeholder="Search by intern name, email, report name, document name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm('')}
                    className="absolute right-3 top-3 h-4 w-4 text-gray-400 hover:text-gray-600"
                  >
                    ×
                  </button>
                )}
              </div>
              {searchTerm && (
                <div className="mt-1 text-xs text-gray-500">
                  Searching for "{searchTerm}" - {filteredReports.length} results found
                </div>
              )}
            </div>

            {/* Filter Toggle */}
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2"
            >
              <Filter className="h-4 w-4" />
              Filters
              <ChevronDown className={`h-4 w-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
            </Button>
          </div>

          {/* Expanded Filters */}
          {showFilters && (
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t">
              <div>
                <label className="block text-sm font-medium text-gray-800 mb-1">Status</label>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-400 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                <input
                  type="date"
                  value={filterDate}
                  onChange={(e) => setFilterDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Reports Table */}
      <Card className="bg-white border-0 shadow-xl">
        <CardHeader className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
          <CardTitle className="flex items-center gap-3 text-xl font-bold text-gray-900">
            <div className="p-2 bg-indigo-600 rounded-lg">
              <FileCheck className="h-5 w-5 text-white" />
            </div>
            Submission Reports
          </CardTitle>
          <CardDescription className="text-gray-600 font-medium">
            Review and respond to intern submissions
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredReports.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">
                {reports.length === 0 ? 'No reports available' : 'No reports match your search criteria'}
              </p>
              {searchTerm && reports.length > 0 && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="mt-2 text-sm text-indigo-600 hover:text-indigo-800 underline"
                >
                  Clear Search
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b-2 border-gray-200">
                    <th className="text-left py-4 px-6 font-semibold text-gray-900 uppercase tracking-wide text-sm">Intern</th>
                    <th className="text-left py-4 px-6 font-semibold text-gray-900 uppercase tracking-wide text-sm">Report</th>
                    <th className="text-left py-4 px-6 font-semibold text-gray-900 uppercase tracking-wide text-sm">Date</th>
                    <th className="text-left py-4 px-6 font-semibold text-gray-900 uppercase tracking-wide text-sm">Status</th>
                    <th className="text-left py-4 px-6 font-semibold text-gray-900 uppercase tracking-wide text-sm">Reviewed By</th>
                    <th className="text-left py-4 px-6 font-semibold text-gray-900 uppercase tracking-wide text-sm">Feedback</th>
                    <th className="text-center py-4 px-6 font-semibold text-gray-900 uppercase tracking-wide text-sm">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredReports.map((report) => {
                    const statusConfig = getStatusColor(report.status);
                    const StatusIcon = statusConfig.icon;
                    
                    return (
                      <tr key={report.id} className="border-b hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50 transition-all duration-200">
                        <td className="py-3 px-4">
                          <div>
                            <p className="font-medium text-gray-900">{highlightText(report.internName, searchTerm)}</p>
                            <p className="text-sm text-gray-500">{highlightText(report.internEmail, searchTerm)}</p>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div>
                            <p className="font-medium text-gray-900">{highlightText(report.reportName, searchTerm)}</p>
                            <p className="text-sm text-gray-500 truncate max-w-xs">{highlightText(report.documentName, searchTerm)}</p>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Calendar className="h-4 w-4" />
                            {report.submissionDate}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium"
                            style={{
                              backgroundColor: statusConfig.bg,
                              color: statusConfig.color
                            }}
                          >
                            <StatusIcon className="h-3 w-3" />
                            {report.status.charAt(0).toUpperCase() + report.status.slice(1)}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="text-sm">
                            {report.reviewedBy ? (
                              <div>
                                <p className="font-medium text-gray-900">{report.reviewedBy}</p>
                                <p className="text-gray-500">
                                  {report.reviewedAt ? new Date(report.reviewedAt).toLocaleDateString() : '-'}
                                </p>
                              </div>
                            ) : (
                              <span className="text-gray-400">Not reviewed</span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="text-sm max-w-xs">
                            {report.supervisorFeedback ? (
                              <div>
                                <p className="text-gray-700 italic" title={report.supervisorFeedback}>
                                  "{report.supervisorFeedback}"
                                </p>
                              </div>
                            ) : (
                              <span className="text-gray-400">No feedback</span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center justify-center gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleViewDocument(report)}
                              className="flex items-center gap-2 bg-white border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400 transition-all duration-200"
                            >
                              <FileText className="w-4 h-4" />
                              View Document
                            </Button>
                            {report.status === 'pending' && (
                              <>
                                <Button
                                  size="sm"
                                  onClick={() => handleApprove(report.id)}
                                  className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-600 transition-all duration-200 shadow-md"
                                >
                                  <CheckCircle className="w-4 h-4" />
                                  Approve
                                </Button>
                                <Button
                                  size="sm"
                                  onClick={() => handleReject(report.id)}
                                  className="flex items-center gap-2 bg-rose-600 hover:bg-rose-700 text-white border-rose-600 transition-all duration-200 shadow-md"
                                >
                                  <XCircle className="w-4 h-4" />
                                  Reject
                                </Button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default SupervisorReports;
