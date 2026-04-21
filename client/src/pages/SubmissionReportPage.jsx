import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock, FileText, Search, Filter, Download, ChevronDown, Plus } from 'lucide-react';

// Add custom styles for animation
const styles = `
  @keyframes fade-in {
    from {
      opacity: 0;
      transform: translateY(-10px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
  
  .animate-fade-in {
    animation: fade-in 0.3s ease-out;
  }
`;

const SubmissionsReports = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    tasks: '',
    summary: '',
    document: null
  });
  
  // Character limits
  const TASKS_MAX_LENGTH = 200;
  const SUMMARY_MAX_LENGTH = 1000;
  
  // Load submissions from localStorage on component mount
  const [submissions, setSubmissions] = useState(() => {
    try {
      const savedSubmissions = localStorage.getItem('submissionsReports');
      return savedSubmissions ? JSON.parse(savedSubmissions) : [];
    } catch (error) {
      console.error('Error loading submissions:', error);
      return [];
    }
  });

  // Search and filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [filterDate, setFilterDate] = useState('');

  // Filter submissions based on search term and date
  const filteredSubmissions = submissions.filter((submission) => {
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch = searchTerm === '' || 
      submission.reportName?.toLowerCase().includes(searchLower) ||
      submission.documentName?.toLowerCase().includes(searchLower) ||
      submission.status?.toLowerCase().includes(searchLower) ||
      submission.supervisorFeedback?.toLowerCase().includes(searchLower) ||
      submission.reviewedBy?.toLowerCase().includes(searchLower) ||
      submission.date?.includes(searchLower) ||
      (submission.tasks && submission.tasks.toLowerCase().includes(searchLower)) ||
      (submission.summary && submission.summary.toLowerCase().includes(searchLower));
    
    const matchesDate = filterDate === '' || submission.date === filterDate;
    
    return matchesSearch && matchesDate;
  });

  // Re-read localStorage on component mount and when returning to this page
  useEffect(() => {
    const loadSubmissions = () => {
      try {
        const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
        
        const savedSubmissions = localStorage.getItem('submissionsReports');
        if (savedSubmissions) {
          const updatedSubmissions = JSON.parse(savedSubmissions);
          setSubmissions(updatedSubmissions);
        } else {
          // If no data found, clear the state
          setSubmissions([]);
        }
      } catch (error) {
        console.error('Error re-loading submissions:', error);
      }
    };

    const handleStorageChange = (event) => {
      loadSubmissions();
    };

    const handleStorageCleared = (event) => {
      setSubmissions([]); // Force clear state
    };

    // Load immediately on mount
    loadSubmissions();

    // Listen for storage events
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('storage-updated', handleStorageChange);
    window.addEventListener('storage-cleared', handleStorageCleared);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('storage-updated', handleStorageChange);
      window.removeEventListener('storage-cleared', handleStorageCleared);
    };
  }, []);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);

  // Inject custom styles
  useEffect(() => {
    const styleElement = document.createElement('style');
    styleElement.textContent = styles;
    document.head.appendChild(styleElement);
    
    return () => {
      document.head.removeChild(styleElement);
    };
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    // Apply character limits
    let newValue = value;
    if (name === 'tasks' && value.length > TASKS_MAX_LENGTH) {
      newValue = value.slice(0, TASKS_MAX_LENGTH);
    } else if (name === 'summary' && value.length > SUMMARY_MAX_LENGTH) {
      newValue = value.slice(0, SUMMARY_MAX_LENGTH);
    }
    
    setFormData(prev => ({
      ...prev,
      [name]: newValue
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setFormData(prev => ({
      ...prev,
      document: file
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Convert file to base64 for localStorage storage
      let documentData = null;
      if (formData.document) {
        const reader = new FileReader();
        documentData = await new Promise((resolve) => {
          reader.onload = () => {
            resolve({
              name: formData.document.name,
              type: formData.document.type,
              size: formData.document.size,
              data: reader.result // base64 string
            });
          };
          reader.readAsDataURL(formData.document);
        });
      }
      
      // Add intern name and email from auth userInfo JSON object
      const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
        
      // Add new submission to history
      const newSubmission = {
        id: submissions.length + 1,
        reportName: 'Daily Report',
        date: new Date().toISOString().split('T')[0],
        status: 'pending',
        reviewedBy: '-',
        reviewedAt: '-',
        tasks: formData.tasks,
        summary: formData.summary,
        document: documentData,
        documentName: formData.document ? formData.document.name : null,
        documentType: formData.document ? formData.document.type : null,
        submittedAt: new Date().toISOString(),
        internName: userInfo.name || 'Unknown',
        internEmail: userInfo.email || 'No email',
        userName: userInfo.name || 'Unknown'
      };
      
      // Update state and localStorage
      const updatedSubmissions = [newSubmission, ...submissions];
      setSubmissions(updatedSubmissions);
      
      // Save to localStorage
      try {
        localStorage.setItem('submissionsReports', JSON.stringify(updatedSubmissions));
      } catch (error) {
        console.error('Error saving to localStorage:', error);
      }
      
      // Reset form
      setFormData({
        tasks: '',
        summary: '',
        document: null
      });
      
      // Show success message
      setShowSuccessMessage(true);
      
      // Hide success message after 5 seconds
      setTimeout(() => {
        setShowSuccessMessage(false);
      }, 5000);
    } catch (error) {
      alert('Failed to submit report. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleViewDocument = (submission) => {
    if (submission.document) {
      try {
        let fileURL;
        
        // Handle base64 stored files
        if (typeof submission.document === 'object' && submission.document.data) {
          // Create blob from base64 data
          const base64Data = submission.document.data.split(',')[1]; // Remove data URL prefix
          const byteCharacters = atob(base64Data);
          const byteNumbers = new Array(byteCharacters.length);
          for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i);
          }
          const byteArray = new Uint8Array(byteNumbers);
          const blob = new Blob([byteArray], { type: submission.document.type });
          fileURL = URL.createObjectURL(blob);
        } else if (submission.document instanceof File) {
          // Handle direct File objects (for current session)
          fileURL = URL.createObjectURL(submission.document);
        } else {
          console.error('Invalid document format');
          return;
        }
        
        // Open the file in a new window
        if (submission.documentType === 'application/pdf') {
          window.open(fileURL, '_blank');
        } else if (submission.documentType.startsWith('image/')) {
          window.open(fileURL, '_blank');
        } else {
          // For other file types, download the file
          const a = document.createElement('a');
          a.href = fileURL;
          a.download = submission.documentName || 'document';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
        }
        
        // Clean up object URL after a delay
        setTimeout(() => URL.revokeObjectURL(fileURL), 1000);
      } catch (error) {
        console.error('Error viewing document:', error);
        alert('Failed to view document. Please try again.');
      }
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved':
        return { bg: '#D1FAE5', color: '#10B981' };
      case 'pending':
        return { bg: '#FEF3C7', color: '#D97706' };
      case 'rejected':
        return { bg: '#FEE2E2', color: '#DC2626' };
      default:
        return { bg: '#F3F4F6', color: '#6B7280' };
    }
  };

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-gray-50">
      {/* Success Message - Top Right Corner */}
      {showSuccessMessage && (
        <div className="fixed top-4 right-4 z-50 animate-fade-in">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-3 shadow-lg">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                    <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                    </svg>
                  </div>
                </div>
                <div className="flex-1">
                  <h4 className="text-sm font-semibold text-green-800">Success!</h4>
                  <p className="text-sm text-green-700">Your daily report has been submitted successfully.</p>
                </div>
                <button
                  onClick={() => setShowSuccessMessage(false)}
                  className="flex-shrink-0 text-green-500 hover:text-green-700 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                  </svg>
                </button>
              </div>
        </div>
      )}
      
      {/* Main Content */}
      <div className="flex-1 p-4 lg:p-6 lg:max-w-4xl xl:max-w-5xl order-1 lg:order-2">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/daily-diary')}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors duration-200 font-medium"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </button>
          
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-blue-600 rounded-lg shadow-lg">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-1">Submission Report</h1>
                <p className="text-gray-600 font-medium">Submit your daily work report and track your progress</p>
              </div>
            </div>
          </div>
        </div>

        {/* Form Section */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 lg:p-8 mb-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-blue-50 to-transparent rounded-bl-full opacity-50"></div>
          <div className="relative">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <FileText className="w-5 h-5 text-blue-600" />
              </div>
              Daily Report Form
            </h2>
          
          <form onSubmit={handleSubmit} className="space-y-4 lg:space-y-5">
            {/* Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={new Date().toLocaleDateString('en-US', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                  readOnly
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-700 cursor-not-allowed"
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">Current date - cannot be changed</p>
            </div>

            {/* Tasks Completed */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tasks Completed *
              </label>
              <textarea
                name="tasks"
                value={formData.tasks}
                onChange={(e) => setFormData({...formData, tasks: e.target.value})}
                rows="4"
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none bg-gray-50"
                placeholder="Describe the tasks you completed today..."
              />
            </div>

            {/* Summary */}
            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-2">
                Summary <span className="text-rose-500 ml-1">*</span>
              </label>
              <textarea
                name="summary"
                value={formData.summary}
                onChange={(e) => setFormData({...formData, summary: e.target.value})}
                rows="3"
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none bg-gray-50"
                placeholder="Provide a summary of your work..."
              />
            </div>

            {/* Document Upload */}
            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-2">
                Document (Optional)
              </label>
              <div className="relative">
                <FileText className="absolute left-3 top-3 w-4 h-4 text-indigo-500" />
                <input
                  type="file"
                  name="document"
                  onChange={handleFileChange}
                  accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif,.bmp,.webp"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                />
                {formData.document && (
                  <div className="mt-3 p-3 bg-indigo-50 border border-indigo-200 rounded-lg">
                    <p className="text-sm text-indigo-800">
                      <span className="font-medium">Selected:</span> {formData.document.name}
                      {formData.document.type.startsWith('image/') && (
                        <span className="ml-2 text-xs text-indigo-600 bg-indigo-100 px-2 py-1 rounded">Image</span>
                      )}
                    </p>
                  </div>
                )}
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Supported formats: PDF, DOC, DOCX, TXT, JPG, PNG, GIF, BMP, WEBP
              </p>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end pt-4">
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 font-medium shadow-md transition-all duration-200"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Submitting...
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    Submit Report
                  </>
                )}
              </button>
            </div>
          </form>
          </div>
        </div>
      </div>

      {/* Sidebar - History */}
      <div className="w-full lg:w-96 bg-white border-t lg:border-t-0 lg:border-l border-gray-200 p-4 lg:flex-shrink-0 order-2 lg:order-1">
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-600" />
            Submission History
          </h2>
          
          {/* Search and Filter */}
          <div className="mb-3">
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-2 top-2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search submissions..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-8 pr-8 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm('')}
                    className="absolute right-2 top-2 w-4 h-4 text-gray-400 hover:text-gray-600"
                  >
                    ×
                  </button>
                )}
              </div>
              <div className="relative">
                <Calendar className="absolute left-2 top-2 w-4 h-4 text-gray-400" />
                <input
                  type="date"
                  placeholder="Filter by date..."
                  value={filterDate}
                  onChange={(e) => setFilterDate(e.target.value)}
                  className="pl-8 pr-8 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
                {filterDate && (
                  <button
                    onClick={() => setFilterDate('')}
                    className="absolute right-2 top-2 w-4 h-4 text-gray-400 hover:text-gray-600"
                  >
                    ×
                  </button>
                )}
              </div>
            </div>
            {(searchTerm || filterDate) && (
              <div className="mt-2 flex items-center justify-between">
                <div className="text-xs text-gray-500">
                  Showing {filteredSubmissions.length} of {submissions.length} submissions
                  {searchTerm && ` for "${searchTerm}"`}
                  {filterDate && ` on ${filterDate}`}
                </div>
                <button
                  onClick={() => {
                    setSearchTerm('');
                    setFilterDate('');
                  }}
                  className="text-xs text-indigo-600 hover:text-indigo-800 font-medium"
                >
                  Clear All
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Submissions Table */}
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] lg:min-w-[700px]">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="text-left py-3 px-3 lg:px-4 text-xs font-semibold text-gray-700 whitespace-nowrap">Report Name</th>
                  <th className="text-left py-3 px-3 lg:px-4 text-xs font-semibold text-gray-700 whitespace-nowrap">Date</th>
                  <th className="text-left py-3 px-3 lg:px-4 text-xs font-semibold text-gray-700 whitespace-nowrap">Status</th>
                  <th className="text-left py-3 px-3 lg:px-4 text-xs font-semibold text-gray-700 whitespace-nowrap">Supervisor Feedback</th>
                  <th className="text-center py-3 px-2 lg:px-3 text-xs font-semibold text-gray-700 whitespace-nowrap">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredSubmissions.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-8 text-center text-gray-500">
                      <div className="flex flex-col items-center gap-2">
                        <FileText className="w-6 h-6 text-gray-300" />
                        <span className="text-xs">
                          {submissions.length === 0 ? 'No submissions yet' : 'No submissions match your search criteria'}
                        </span>
                        {(searchTerm || filterDate) && submissions.length > 0 && (
                          <button
                            onClick={() => {
                              setSearchTerm('');
                              setFilterDate('');
                            }}
                            className="text-xs text-indigo-600 hover:text-indigo-800 underline"
                          >
                            Clear filters
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredSubmissions.map((submission) => {
                    const statusColors = getStatusColor(submission.status);
                    return (
                      <tr key={submission.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                        <td className="py-3 px-3 lg:px-4">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded bg-blue-100 flex items-center justify-center flex-shrink-0">
                              <FileText className="w-3 h-3 text-blue-600" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <span className="text-xs font-medium text-gray-800 block truncate" title={submission.reportName}>{submission.reportName}</span>
                              {submission.documentName && (
                                <span className="text-xs text-gray-500 block truncate" title={submission.documentName}>{submission.documentName}</span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3 lg:px-4 whitespace-nowrap">
                          <span className="text-xs text-gray-600">{submission.date}</span>
                        </td>
                        <td className="py-3 px-3 lg:px-4 whitespace-nowrap">
                          <span
                            className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium"
                            style={{
                              backgroundColor: statusColors.bg,
                              color: statusColors.color
                            }}
                          >
                            {submission.status}
                          </span>
                        </td>
                        <td className="py-3 px-3 lg:px-4">
                          {submission.supervisorFeedback ? (
                            <div className="max-w-xs lg:max-w-sm">
                              <p className="text-xs text-gray-700 italic" title={submission.supervisorFeedback}>
                                "{submission.supervisorFeedback}"
                              </p>
                              <p className="text-xs text-gray-500 mt-1">
                                - {submission.reviewedBy || 'Supervisor'}
                              </p>
                            </div>
                          ) : (
                            <span className="text-xs text-gray-400">No feedback yet</span>
                          )}
                        </td>
                        <td className="py-3 px-2 lg:px-3 text-center whitespace-nowrap">
                          {submission.document ? (
                            <button
                              onClick={() => handleViewDocument(submission)}
                              className="inline-flex items-center justify-center gap-1 px-2 py-1 text-xs font-medium text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded transition-colors"
                            >
                              <Download className="w-3 h-3" />
                              <span className="hidden sm:inline">View</span>
                            </button>
                          ) : (
                            <span className="text-xs text-gray-400">-</span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Load More */}
        <div className="mt-4 text-center">
          <button className="text-blue-600 hover:text-blue-700 text-xs font-medium">
            Load More
          </button>
        </div>
      </div>
    </div>
  );
};

export default SubmissionsReports;
