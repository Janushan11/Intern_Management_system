import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { CheckCircle, XCircle, Clock, BookOpen, LayoutDashboard, Users, FileText, Settings, LogOut, AlertTriangle } from 'lucide-react';
import { getAllSubmissions, respondToSubmission, getDiaryStats } from '../services/api';

const DiaryFeed = () => {
  const navigate = useNavigate();
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  
  const handleLogoutClick = () => {
    setShowLogoutModal(true);
  };

  const confirmLogout = () => {
    localStorage.removeItem('supervisorInfo');
    localStorage.removeItem('activeSession');
    navigate('/login');
  };

  const cancelLogout = () => {
    setShowLogoutModal(false);
  };

  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [stats, setStats] = useState({
    totalPending: 0,
    reviewedToday: 0,
    approvalRate: 0
  });
  const [processingId, setProcessingId] = useState(null);

  useEffect(() => {
    fetchSubmissions();
    fetchStats();
  }, []);

  const fetchSubmissions = async () => {
    try {
      const { data } = await getAllSubmissions();
      setSubmissions(data.map(sub => ({
        _id: sub._id,
        internName: sub.internName,
        internId: sub.intern?._id || sub.intern,
        role: sub.intern?.role || 'Intern',
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(sub.internName)}&background=random`,
        submittedAt: formatTimeAgo(sub.submittedDate),
        category: sub.category.charAt(0).toUpperCase() + sub.category.slice(1),
        description: sub.description,
        hoursWorked: sub.hoursWorked,
        status: sub.status,
        files: sub.files || [],
        supervisorFeedback: sub.supervisorFeedback,
        submittedDate: sub.submittedDate
      })));
    } catch (error) {
      console.error('Error fetching submissions:', error);
      toast.error('Failed to fetch diary submissions');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const { data } = await getDiaryStats();
      setStats({
        totalPending: data.totalPending,
        reviewedToday: data.reviewedToday,
        approvalRate: data.approvalRate
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const formatTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours === 1) return '1 hour ago';
    if (diffInHours < 24) return `${diffInHours} hours ago`;
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays === 1) return '1 day ago';
    return `${diffInDays} days ago`;
  };

  const handleApprove = async (id) => {
    setProcessingId(id);
    try {
      await respondToSubmission(id, 'approved', '');
      setSubmissions(submissions.map(sub => 
        sub._id === id ? { ...sub, status: 'approved' } : sub
      ));
      toast.success('Entry approved successfully!');
      fetchStats();
    } catch (error) {
      console.error('Error approving submission:', error);
      toast.error(error.response?.data?.message || 'Failed to approve entry');
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (id, feedback) => {
    setProcessingId(id);
    try {
      await respondToSubmission(id, 'rejected', feedback);
      setSubmissions(submissions.map(sub => 
        sub._id === id ? { ...sub, status: 'rejected', supervisorFeedback: feedback } : sub
      ));
      toast.success('Entry rejected with feedback');
      fetchStats();
    } catch (error) {
      console.error('Error rejecting submission:', error);
      toast.error(error.response?.data?.message || 'Failed to reject entry');
    } finally {
      setProcessingId(null);
    }
  };

  const updateStats = () => {
    const pending = submissions.filter(s => s.status === 'pending').length;
    const reviewedToday = submissions.filter(s => s.status !== 'pending').length;
    const total = submissions.length;
    const approved = submissions.filter(s => s.status === 'approved').length;
    
    setStats({
      totalPending: pending,
      reviewedToday: reviewedToday,
      approvalRate: total > 0 ? Math.round((approved / total) * 100) : 0
    });
  };

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 fixed h-full">
        <div className="p-6">
          <div className="flex items-center gap-3 mb-8">
            <div className="bg-gradient-to-r from-blue-600 to-cyan-600 p-2 rounded-lg">
              <span className="text-white font-bold text-xl">S</span>
            </div>
            <div>
              <h1 className="font-bold text-gray-800">Skill Nest</h1>
              <p className="text-xs text-gray-500">Supervisor Panel</p>
            </div>
          </div>
          <nav className="space-y-1">
            <Link to="#" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">
              <LayoutDashboard className="h-5 w-5" /> Dashboard
            </Link>
            <Link to="/supervisor/diary-feed" className="flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-blue-50 to-cyan-50 text-blue-700 rounded-lg font-medium border-l-4 border-blue-500">
              <FileText className="h-5 w-5" />
              <span>Diary Feed</span>
              {stats.totalPending > 0 && <span className="ml-auto bg-blue-500 text-white text-xs px-2 py-1 rounded-full">{stats.totalPending}</span>}
            </Link>
            <Link to="/supervisor-connection-requests" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">
              <Users className="h-5 w-5" /> Connection Requests
            </Link>
            <Link to="/supervisor/leave-requests" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">
              <Clock className="h-5 w-5" /> Leave Requests
            </Link>
            <Link to="#" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">
              <FileText className="h-5 w-5" /> Reports
            </Link>
            <Link to="#" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">
              <Settings className="h-5 w-5" /> Settings
            </Link>
          </nav>
        </div>
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200 bg-white">
          <button onClick={handleLogoutClick} className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-red-50 hover:text-red-600 rounded-lg w-full transition-colors">
            <LogOut className="h-5 w-5" /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64 p-8">
        {/* Header */}
        <div className="mb-8">
          {!isSidebarOpen && (
              <button
                onClick={toggleSidebar}
                className="mb-4 p-2 rounded-lg bg-white shadow-sm hover:shadow-md transition-shadow"
              >
                <svg className="h-6 w-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path>
                </svg>
              </button>
            )}
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-800 mb-2">Daily Diary Approval</h1>
                <p className="text-gray-600">Review and validate the daily task logs submitted by your interns.</p>
              </div>
              <div className="flex items-center space-x-3">
                <div className="bg-white px-4 py-2 rounded-lg shadow-sm">
                  <span className="text-sm text-gray-500">Supervisor</span>
                </div>
                <div className="h-10 w-10 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-full flex items-center justify-center text-white font-semibold">
                  S
                </div>
              </div>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-3 gap-6 mb-8">
            <div className="bg-blue-50 border border-blue-100 rounded-xl p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Total Pending</p>
                  <p className="text-sm text-gray-500">Entries</p>
                </div>
                <p className="text-3xl font-bold text-gray-800">{stats.totalPending}</p>
              </div>
            </div>
            <div className="bg-green-50 border border-green-100 rounded-xl p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Reviewed Today</p>
                  <p className="text-sm text-gray-500">Entries</p>
                </div>
                <p className="text-3xl font-bold text-gray-800">{stats.reviewedToday}</p>
              </div>
            </div>
            <div className="bg-teal-50 border border-teal-100 rounded-xl p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Approval Rate</p>
                  <p className="text-sm text-gray-500">Success Rate</p>
                </div>
                <p className="text-3xl font-bold text-teal-600">{stats.approvalRate}%</p>
              </div>
            </div>
          </div>

          {/* Submissions List */}
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-gray-800">Pending Diary Reviews</h2>
            
            {submissions.filter(s => s.status === 'pending').length === 0 ? (
              <div className="bg-white rounded-lg shadow-sm p-8 text-center">
                <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No pending diary submissions to review</p>
              </div>
            ) : (
              submissions.filter(s => s.status === 'pending').map((submission) => (
                <div key={submission._id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                  {/* Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center space-x-4">
                      <img 
                        src={submission.avatar} 
                        alt={submission.internName}
                        className="h-12 w-12 rounded-full"
                      />
                      <div>
                        <h3 className="font-semibold text-gray-800">{submission.internName}</h3>
                        <p className="text-sm text-gray-500">{submission.role}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-500">Submitted</p>
                      <p className="text-sm font-medium text-gray-700">{submission.submittedAt}</p>
                    </div>
                  </div>

                  {/* Category & Hours */}
                  <div className="flex items-center space-x-4 mb-4">
                    <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                      {submission.category}
                    </span>
                    <span className="flex items-center text-sm text-gray-600">
                      <Clock className="h-4 w-4 mr-1 text-green-500" />
                      {submission.hoursWorked} Hours
                    </span>
                  </div>

                  {/* Description */}
                  <div className="mb-4">
                    <h4 className="text-sm font-semibold text-gray-700 mb-2">Today&apos;s Work Summary:</h4>
                    <p className="text-gray-600 text-sm leading-relaxed">{submission.description}</p>
                  </div>

                  {/* Files */}
                  {submission.files && submission.files.length > 0 && (
                    <div className="mb-4">
                      <p className="text-sm font-semibold text-gray-700 mb-2">Attachments:</p>
                      <div className="flex flex-wrap gap-2">
                        {submission.files.map((file, index) => (
                          <a 
                            key={index} 
                            href={`http://localhost:5000${file.path}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center space-x-2 px-3 py-2 bg-gray-50 hover:bg-blue-50 rounded-lg border border-gray-200 hover:border-blue-300 transition-colors cursor-pointer"
                          >
                            <svg className="h-4 w-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"></path>
                            </svg>
                            <span className="text-sm text-gray-700">{file.name}</span>
                            <span className="text-xs text-gray-500">({file.size})</span>
                            <svg className="h-3 w-3 text-gray-400 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path>
                            </svg>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Feedback Input */}
                  <div className="mb-4">
                    <label className="text-sm font-medium text-gray-700 mb-2 block">
                      Add feedback (Reason for rejection)
                    </label>
                    <textarea
                      placeholder="Provide feedback or reason for rejection..."
                      className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-sm"
                      rows={2}
                      onChange={(e) => submission.feedback = e.target.value}
                    />
                  </div>

                  {/* Action Buttons */}
                  <div className="flex space-x-3">
                    <button
                      onClick={() => handleApprove(submission._id)}
                      className="flex-1 flex items-center justify-center space-x-2 px-4 py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg font-medium transition-colors"
                    >
                      <CheckCircle className="h-5 w-5" />
                      <span>Approve Entry</span>
                    </button>
                    <button
                      onClick={() => handleReject(submission._id, submission.feedback)}
                      className="flex-1 flex items-center justify-center space-x-2 px-4 py-3 bg-white border-2 border-red-200 text-red-600 hover:bg-red-50 rounded-lg font-medium transition-colors"
                    >
                      <XCircle className="h-5 w-5" />
                      <span>Reject Entry</span>
                    </button>
                  </div>
                </div>
              ))
            )}

            {/* Recently Reviewed */}
            {submissions.filter(s => s.status !== 'pending').length > 0 && (
              <>
                <h2 className="text-xl font-semibold text-gray-800 mt-8">Recently Reviewed</h2>
                {submissions.filter(s => s.status !== 'pending').map((submission) => (
                  <div key={submission._id} className="bg-gray-50 rounded-xl border border-gray-200 p-6 opacity-75">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-4">
                        <img 
                          src={submission.avatar} 
                          alt={submission.internName}
                          className="h-10 w-10 rounded-full"
                        />
                        <div>
                          <h3 className="font-medium text-gray-700">{submission.internName}</h3>
                          <p className="text-sm text-gray-500">{submission.category} • {submission.hoursWorked}h</p>
                        </div>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                        submission.status === 'approved' 
                          ? 'bg-green-100 text-green-700' 
                          : 'bg-red-100 text-red-700'
                      }`}>
                        {submission.status === 'approved' ? 'Approved' : 'Rejected'}
                      </span>
                    </div>
                    {submission.feedback && (
                      <p className="mt-3 text-sm text-gray-600">
                        <span className="font-medium">Feedback:</span> {submission.feedback}
                      </p>
                    )}
                  </div>
                ))}
              </>
            )}
          </div>
      </main>

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full mx-4 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-gradient-to-r from-red-500 to-red-600 p-2 rounded-lg">
                <AlertTriangle className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-800">Confirm Logout</h3>
            </div>
            <p className="text-gray-600 mb-6">Are you sure you want to logout? You will need to login again to access your account.</p>
            <div className="flex gap-3">
              <button
                onClick={cancelLogout}
                className="flex-1 px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmLogout}
                className="flex-1 px-4 py-3 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white rounded-lg font-medium transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DiaryFeed;
