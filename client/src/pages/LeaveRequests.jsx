import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Textarea } from '../components/ui/textarea';
import { toast } from 'sonner';
import { getPendingLeaveRequests, getAllLeaveRequests, respondToLeaveRequest, getLeaveStats } from '../services/api';
import { LayoutDashboard, Users, FileText, Settings, LogOut, CheckCircle, XCircle, Clock, User, Calendar, MessageSquare, Download, AlertTriangle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function LeaveRequests() {
  const [pendingRequests, setPendingRequests] = useState([]);
  const [allRequests, setAllRequests] = useState([]);
  const [stats, setStats] = useState({
    totalPending: 0,
    totalApproved: 0,
    totalRejected: 0,
    approvedThisWeek: 0,
    rejectedToday: 0
  });
  const [feedback, setFeedback] = useState({});
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('pending');
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [pendingRes, allRes, statsRes] = await Promise.all([
        getPendingLeaveRequests(),
        getAllLeaveRequests(),
        getLeaveStats()
      ]);
      setPendingRequests(pendingRes.data);
      setAllRequests(allRes.data);
      setStats(statsRes.data);
    } catch (error) {
      toast.error('Failed to fetch leave requests');
    } finally {
      setLoading(false);
    }
  };

  const handleRespond = async (id, status) => {
    try {
      await respondToLeaveRequest(id, { status, feedback: feedback[id] || '' });
      toast.success(`Leave request ${status}`);
      setFeedback({ ...feedback, [id]: '' });
      fetchData();
    } catch (error) {
      toast.error('Failed to respond to request');
    }
  };

  const formatDate = (dateStr) => new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  const getLeaveTypeLabel = (type) => {
    const labels = {
      personal: 'Personal',
      work_from_home: 'Work From Home',
      academic: 'Academic',
      medical: 'Medical Leave',
      casual: 'Casual Leave',
      other: 'Other'
    };
    return labels[type] || type;
  };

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
            <Link to="/supervisor/diary-feed" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">
              <FileText className="h-5 w-5" /> Diary Feed
            </Link>
            
            <Link to="/supervisor-connection-requests" className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors">
              <Users className="h-5 w-5" /> Connection Requests
            </Link>
            <Link to="/supervisor/leave-requests" className="flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-blue-50 to-cyan-50 text-blue-700 rounded-lg font-medium border-l-4 border-blue-500">
              <Clock className="h-5 w-5" />
              <span>Leave Requests</span>
              {stats.totalPending > 0 && <span className="ml-auto bg-blue-500 text-white text-xs px-2 py-1 rounded-full">{stats.totalPending}</span>}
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
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Leave Request Approval</h1>
          <p className="text-gray-600 mb-6">Manage and respond to time-off applications submitted by your interns</p>

          {/* Stats Cards */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            <Card>
              <CardContent className="p-4">
                <p className="text-sm text-gray-500">Total Pending</p>
                <p className="text-3xl font-bold text-gray-800">{stats.totalPending}</p>
                <p className="text-xs text-gray-400">Entries</p>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200">
              <CardContent className="p-4">
                <p className="text-sm text-blue-700">Approved This Week</p>
                <p className="text-3xl font-bold text-blue-600">{stats.approvedThisWeek}</p>
                <p className="text-xs text-blue-500">Entries</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-sm text-gray-500">Rejected Today</p>
                <p className="text-3xl font-bold text-red-500">{stats.rejectedToday}</p>
                <p className="text-xs text-gray-400">Entry</p>
              </CardContent>
            </Card>
          </div>

          {/* Tabs */}
          <div className="flex gap-4 mb-6 border-b">
            <button onClick={() => setActiveTab('pending')} className={`pb-2 px-4 font-medium ${activeTab === 'pending' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500'}`}>
              Pending Requests ({stats.totalPending})
            </button>
            <button onClick={() => setActiveTab('history')} className={`pb-2 px-4 font-medium ${activeTab === 'history' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-500'}`}>
              Request History
            </button>
          </div>

          {/* Content */}
          {loading ? (
            <p className="text-center py-8">Loading...</p>
          ) : activeTab === 'pending' ? (
            <div className="space-y-4">
              <h2 className="text-xl font-bold">Review Pending Leave Requests</h2>
              {pendingRequests.length === 0 ? (
                <Card>
                  <CardContent className="p-12 text-center text-gray-400">
                    <Clock className="h-12 w-12 mx-auto mb-4" />
                    <p>No pending leave requests to review</p>
                  </CardContent>
                </Card>
              ) : (
                pendingRequests.map((request) => (
                  <Card key={request._id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-start gap-4 mb-4">
                        <div className="bg-gray-200 rounded-full p-3">
                          <User className="h-6 w-6 text-gray-500" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-bold text-lg">{request.internName}</h3>
                          <p className="text-sm text-gray-500">UI/UX Intern</p>
                        </div>
                        <span className="text-sm text-gray-400">{formatDate(request.submittedAt)}</span>
                      </div>

                      <div className="grid grid-cols-2 gap-4 mb-4">
                        <div>
                          <p className="text-sm text-gray-500">Type</p>
                          <span className="inline-block bg-gray-100 px-3 py-1 rounded-full text-sm mt-1">{getLeaveTypeLabel(request.leaveType)}</span>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500">Duration</p>
                          <p className="font-medium">{formatDate(request.startDate)} - {formatDate(request.endDate)} ({request.totalDays} Days)</p>
                        </div>
                      </div>

                      <div className="mb-4">
                        <p className="text-sm text-gray-500 mb-1">Reason for Leave</p>
                        <p className="text-gray-700">{request.reason}</p>
                      </div>

                      <Textarea
                        placeholder="Add comments or reason for rejection..."
                        value={feedback[request._id] || ''}
                        onChange={(e) => setFeedback({ ...feedback, [request._id]: e.target.value })}
                        className="mb-4"
                      />

                      <div className="flex gap-3">
                        <Button onClick={() => handleRespond(request._id, 'approved')} className="flex-1 bg-emerald-500 hover:bg-emerald-600">
                          <CheckCircle className="h-4 w-4 mr-2" /> Approve Leave
                        </Button>
                        <Button onClick={() => handleRespond(request._id, 'rejected')} variant="outline" className="flex-1 border-red-200 text-red-500 hover:bg-red-50">
                          <XCircle className="h-4 w-4 mr-2" /> Reject Leave
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <h2 className="text-xl font-bold">Request History</h2>
              {allRequests.filter(r => r.status !== 'pending').length === 0 ? (
                <Card>
                  <CardContent className="p-12 text-center text-gray-400">
                    <Clock className="h-12 w-12 mx-auto mb-4" />
                    <p>No processed requests yet</p>
                  </CardContent>
                </Card>
              ) : (
                allRequests.filter(r => r.status !== 'pending').map((request) => (
                  <Card key={request._id} className="opacity-75">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-4">
                          <div className="bg-gray-200 rounded-full p-3">
                            <User className="h-6 w-6 text-gray-500" />
                          </div>
                          <div>
                            <h3 className="font-bold">{request.internName}</h3>
                            <p className="text-sm text-gray-500">{getLeaveTypeLabel(request.leaveType)} • {request.totalDays} days</p>
                          </div>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                          request.status === 'approved' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {request.status === 'approved' ? 'Approved' : 'Rejected'}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">{request.reason}</p>
                      {request.supervisorFeedback && (
                        <p className="text-sm text-gray-500 mt-2 bg-gray-50 p-2 rounded">
                          <strong>Feedback:</strong> {request.supervisorFeedback}
                        </p>
                      )}
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          )}

          {/* Legend */}
          <div className="mt-8 p-4 bg-white rounded-lg border">
            <h3 className="font-bold mb-3">Status Legend</h3>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-purple-300"></div>
                <span className="text-gray-600">Approved leaves will appear on intern's calendar</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-400"></div>
                <span className="text-gray-600">Rejected requests are archived</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-gray-300"></div>
                <span className="text-gray-600">Pending review from supervisor</span>
              </div>
            </div>
          </div>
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
}
