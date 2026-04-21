import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Users, 
  BookOpen, 
  Calendar, 
  ArrowRight, 
  TrendingUp, 
  Clock, 
  CheckCircle,
  AlertCircle,
  Bell,
  AlertTriangle
} from 'lucide-react';
import { 
  getSupervisorDashboard,
  getConnectedInterns,
  getInternAttendance,
  deleteConnection,
  getPendingConnections
} from '../services/api';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import SupervisorOnboardingModal from '../components/supervisor/SupervisorOnboardingModal';
import InternDetailPanel from '../components/supervisor/InternDetailPanel';
import { useAuth } from '../context/AuthContext';
import { toast } from 'sonner';

export default function SupervisorDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [stats, setStats] = useState({
    connections: 0,
    diaries: 0,
    leaves: 0,
    todayDiaries: 0,
    totalActiveInterns: 0
  });
  const [loading, setLoading] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [selectedIntern, setSelectedIntern] = useState(null);
  
  // Connected Interns State
  const [connectedInterns, setConnectedInterns] = useState([]);
  const [internsLoading, setInternsLoading] = useState(true);
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    internId: null,
    internName: ''
  });
  
  // Avatar colors for interns
  const avatarColors = ['#18C08F', '#3B82F6', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#14B8A6', '#F97316'];
  
  // Helper function to get initials from name
  const getInitials = (name) => {
    if (!name) return 'UN';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };
  
  // Helper function to get status colors
  const getStatusColors = (status) => {
    switch (status) {
      case 'Active':
        return { bg: '#D1FAE5', color: '#10B981' };
      case 'Away':
        return { bg: '#FEF3C7', color: '#F59E0B' };
      default:
        return { bg: '#F3F4F6', color: '#6B7280' };
    }
  };
  
  const formatTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMs = now - date;
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
    const diffInDays = Math.floor(diffInHours / 24);

    if (diffInHours < 1) {
        return 'Just now';
    } else if (diffInHours < 24) {
        return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
    } else {
        return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`;
    }
  };

  const getProgressColor = (percentage) => {
    if (percentage < 50) {
        return {
            bg: '#FEE2E2', // Light red background
            color: '#DC2626'  // Red text
        };
    } else if (percentage >= 50 && percentage <= 80) {
        return {
            bg: '#FEF3C7', // Light yellow background
            color: '#D97706'  // Yellow text
        };
    } else {
        return {
            bg: '#D1FAE5', // Light green background
            color: '#059669'  // Green text
        };
    }
  };

  useEffect(() => {
    if (user?.role === 'supervisor' && user?.isFirstLogin) {
        setShowOnboarding(true);
    }
  }, [user]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // Fetch dashboard stats and pending connections separately
        const [dashboardRes, connectionsRes] = await Promise.all([
          getSupervisorDashboard(),
          getPendingConnections()
        ]);
        
        const pendingConnectionsCount = Array.isArray(connectionsRes.data) ? connectionsRes.data.length : 0;
        
        setStats({
          connections: pendingConnectionsCount, // Use actual count from pending connections API
          diaries: dashboardRes.data?.summary?.pendingDiariesCount || 0,
          leaves: dashboardRes.data?.summary?.pendingLeavesCount || 0,
          todayDiaries: dashboardRes.data?.summary?.todayDiariesCount || 0,
          totalActiveInterns: dashboardRes.data?.summary?.totalActiveInterns || 0
        });
      } catch (error) {
        console.error('Failed to fetch dashboard stats:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
    fetchConnectedInterns();
  }, []);
  
  
  const fetchConnectedInterns = async () => {
      try {
        setInternsLoading(true);
        const res = await getConnectedInterns();
        console.log("RAW API RESPONSE:", res);
        console.log("API DATA:", res.data);
        
        // Backend returns { interns: [...] }
        const interns = res?.data?.interns || [];
        
        if (!Array.isArray(interns)) {
          console.error("Interns is not an array:", interns);
          setConnectedInterns([]);
          return;
        }
        
        console.log("Found interns:", interns.length);
        console.log("Sample intern data:", interns[0]);
        
        // Fetch attendance for each intern individually
        const processed = await Promise.all(interns.map(async (intern) => {
          const lastActive = intern.lastActive || intern.createdAt;
          const hours = (new Date() - new Date(lastActive)) / (1000 * 60 * 60);
          
          try {
            // Fetch attendance using the new robust API
            const attendanceRes = await getInternAttendance(intern._id);
            console.log(`Attendance for ${intern.name}:`, attendanceRes.data);
            console.log(`Attendance percentage extracted:`, attendanceRes.data.attendance?.attendancePercentage);
            
            return {
              ...intern,
              attendanceProgress: attendanceRes.data.attendance?.attendancePercentage || 0,
              status: hours <= 24 ? "Active" : "Away",
              lastActiveFormatted: formatTimeAgo(lastActive)
            };
          } catch (attendanceErr) {
            console.error(`Failed to fetch attendance for ${intern.name}:`, attendanceErr);
            return {
              ...intern,
              attendanceProgress: 0,
              status: hours <= 24 ? "Active" : "Away",
              lastActiveFormatted: formatTimeAgo(lastActive)
            };
          }
        }));
        
        console.log("Processed interns with attendance:", processed);
        setConnectedInterns(processed);
        
      } catch (err) {
        console.error("FETCH INTERN ERROR:", err);
        toast.error("Failed to load interns");
        setConnectedInterns([]);
      } finally {
        setInternsLoading(false);
      }
    };
  
  const handleDeleteConnection = (internId, internName) => {
    setDeleteModal({
      isOpen: true,
      internId,
      internName
    });
  };
  
  const confirmDeleteConnection = async () => {
    try {
      console.log('Attempting to delete connection for intern:', deleteModal.internId);
      await deleteConnection(deleteModal.internId);
      setConnectedInterns(prev => prev.filter(intern => intern._id !== deleteModal.internId));
      setDeleteModal({ isOpen: false, internId: null, internName: '' });
      toast.success(`Connection with ${deleteModal.internName} deleted successfully`);
      fetchConnectedInterns();
    } catch (error) {
      console.error('Delete connection error:', error);
      
      // For mock data, just remove from local state
      if (deleteModal.internId.startsWith('mock')) {
        setConnectedInterns(prev => prev.filter(intern => intern._id !== deleteModal.internId));
        setDeleteModal({ isOpen: false, internId: null, internName: '' });
        toast.success(`Connection with ${deleteModal.internName} deleted successfully (mock)`);
        return;
      }
      
      const errorMessage = error.response?.data?.message || 'Failed to delete connection';
      toast.error(errorMessage);
    }
  };
  
  const cancelDeleteConnection = () => {
    setDeleteModal({ isOpen: false, internId: null, internName: '' });
  };

  const metrics = [
    { 
      label: 'Pending Connections', 
      value: stats.connections, 
      icon: <Users className="h-6 w-6" />, 
      color: 'text-blue-600', 
      bg: 'bg-blue-50',
      path: '/supervisor/connections'
    },
    { 
      label: 'Diary Reviews', 
      value: stats.diaries, 
      icon: <BookOpen className="h-6 w-6" />, 
      color: 'text-teal-600', 
      bg: 'bg-teal-50',
      path: '/supervisor/diary-feed'
    },
    { 
      label: 'Leave Requests', 
      value: stats.leaves, 
      icon: <Calendar className="h-6 w-6" />, 
      color: 'text-purple-600', 
      bg: 'bg-purple-50',
      path: '/supervisor/leave-requests'
    },
  ];

  if (selectedIntern) {
    return (
      <div className="max-w-7xl mx-auto py-8">
        <InternDetailPanel 
          intern={selectedIntern} 
          onBack={() => setSelectedIntern(null)} 
        />
      </div>
    );
  }

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-12">
      {/* Welcome Banner */}
      <section className="relative rounded-[2.5rem] border border-slate-200 bg-white p-10 shadow-xl overflow-hidden group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-slate-50 rounded-full -mr-32 -mt-32 transition-transform duration-1000 group-hover:scale-110"></div>
        <div className="relative z-10">
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-teal-600 mb-4 bg-teal-50 inline-block px-4 py-2 rounded-xl border border-teal-100">
            Supervisor Executive
          </p>
          <h1 className="text-4xl lg:text-5xl font-black tracking-tight text-slate-900 uppercase italic">
            Monitor <span className="text-teal-500">Excellence.</span> <br />
            Guide <span className="text-slate-400 font-medium not-italic">the Next Generation.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg font-medium leading-relaxed text-slate-500">
            Your centralized command center for intern mentorship, performance auditing, and departmental coordination.
          </p>
        </div>
      </section>

      {/* Metrics Grid */}
      <section className="grid gap-6 md:grid-cols-3">
        {metrics.map((metric) => (
          <Card key={metric.label} className="group rounded-[2rem] border-slate-100 shadow-lg hover:shadow-2xl transition-all duration-500 bg-white overflow-hidden cursor-pointer" onClick={() => navigate(metric.path)}>
            <CardContent className="p-8">
              <div className="flex items-center justify-between mb-6">
                <div className={`p-4 rounded-2xl ${metric.bg} ${metric.color} transition-transform group-hover:rotate-12`}>
                   {metric.icon}
                </div>
                <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-slate-50 text-slate-400 group-hover:bg-slate-900 group-hover:text-white transition-all">
                   <ArrowRight className="h-5 w-5" />
                </div>
              </div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">{metric.label}</p>
              <div className="text-4xl font-black text-slate-900 flex items-baseline gap-2">
                 {loading ? '--' : metric.value < 10 ? `0${metric.value}` : metric.value}
                 <span className="text-xs font-bold text-slate-300 uppercase tracking-tighter">Queue</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </section>

      {/* Quick Links / Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
         <Card className="rounded-[2.5rem] border-slate-100 shadow-xl bg-white overflow-hidden">
            <CardHeader className="bg-slate-50/50 p-8 border-b border-slate-100">
               <CardTitle className="text-xl font-black uppercase tracking-tight flex items-center gap-3">
                  <TrendingUp className="h-6 w-6 text-teal-600" />
                  Operational Directives
               </CardTitle>
            </CardHeader>
            <CardContent className="p-10 space-y-6">
               <div className="flex gap-4 p-6 bg-slate-50 rounded-[2rem] border border-slate-100 hover:border-teal-200 transition-colors cursor-pointer" onClick={() => navigate('/supervisor/diary-feed')}>
                  <div className="h-12 w-12 bg-white rounded-xl shadow-sm flex items-center justify-center flex-shrink-0">
                     <CheckCircle className={`h-6 w-6 ${stats.diaries > 0 ? 'text-amber-500' : 'text-teal-500'}`} />
                  </div>
                  <div>
                     <h4 className="text-sm font-black uppercase text-slate-900">
                        {stats.diaries > 0 ? `${stats.diaries} Diaries Pending` : 'All Diaries Audited'}
                     </h4>
                     <p className="text-xs font-medium text-slate-500 mt-1">
                        {stats.diaries > 0 ? 'Urgent verification required for intern progress logs.' : 'Weekly technical audit successfully completed.'}
                     </p>
                  </div>
               </div>
               <div className="flex gap-4 p-6 bg-slate-50 rounded-[2rem] border border-slate-100 hover:border-purple-200 transition-colors cursor-pointer" onClick={() => navigate('/supervisor/leave-requests')}>
                  <div className="h-12 w-12 bg-white rounded-xl shadow-sm flex items-center justify-center flex-shrink-0">
                     <Clock className={`h-6 w-6 ${stats.leaves > 0 ? 'text-rose-500' : 'text-purple-500'}`} />
                  </div>
                  <div>
                     <h4 className="text-sm font-black uppercase text-slate-900">
                        {stats.leaves > 0 ? `${stats.leaves} Pending Leaves` : 'No Pending Absences'}
                     </h4>
                     <p className="text-xs font-medium text-slate-500 mt-1">
                        {stats.leaves > 0 ? 'Respond to absence requests to ensure team capacity.' : 'Intern attendance records are fully processed.'}
                     </p>
                  </div>
               </div>
            </CardContent>
         </Card>

         {/* System Notification - REAL DATA */}
         <div className="rounded-[2.5rem] border border-slate-800 shadow-2xl bg-slate-900 text-white overflow-hidden relative group p-10 flex flex-col justify-between min-h-[320px]">
            <div className="absolute top-0 right-0 w-64 h-64 bg-teal-500/10 rounded-full blur-3xl -mr-32 -mt-32 group-hover:scale-125 transition-transform duration-700"></div>
            
            <div className="relative z-10 space-y-8">
              <div className="flex items-center gap-4">
                 <div className="h-12 w-12 bg-teal-500/20 rounded-[1.25rem] flex items-center justify-center border border-teal-500/20">
                    <Bell className="h-6 w-6 text-teal-400" />
                 </div>
                 <h3 className="text-sm font-black uppercase italic tracking-[0.3em] text-teal-400">System Notification</h3>
              </div>

              <p className="text-2xl font-black tracking-tight leading-relaxed text-white">
                 Your intern squad has logged <span className="text-teal-400">{stats.todayDiaries} new diaries</span> today. Please maintain a <span className="text-teal-400 underline decoration-2 underline-offset-8 decoration-teal-500/40">24h audit cycle</span> for protocol.
              </p>
            </div>
            
            <div className="relative z-10 flex items-center gap-5 pt-8 border-t border-slate-800">
               <div className="flex -space-x-3">
                  {[...Array(Math.min(stats.totalActiveInterns, 3))].map((_, i) => (
                    <div key={i} className="h-12 w-12 rounded-full bg-slate-800 border-2 border-slate-900 flex items-center justify-center shadow-2xl group-hover:translate-x-1 transition-transform cursor-pointer">
                      <Users className="h-5 w-5 text-slate-400" />
                    </div>
                  ))}
                  {stats.totalActiveInterns > 3 && (
                    <div className="h-12 w-12 rounded-full bg-teal-500 border-2 border-slate-900 flex items-center justify-center text-[10px] font-black text-white shadow-2xl">
                       +{stats.totalActiveInterns - 3}
                    </div>
                  )}
               </div>
               <div className="space-y-1">
                  <span className="text-[11px] font-black uppercase tracking-widest text-slate-400 block">{stats.totalActiveInterns} ACTIVE INTERNS</span>
                  <p className="text-[9px] font-bold text-teal-500/80 uppercase tracking-tighter italic">Workflow protocol active</p>
               </div>
            </div>
         </div>
      </div>

      {/* Connected Interns Table Section */}
      <div className="rounded-2xl shadow-lg p-8 mt-8" style={{ backgroundColor: '#FFFFFF', borderColor: '#E3E8EE', borderWidth: '1px' }}>
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <div className="p-3 rounded-xl shadow-lg" style={{ backgroundColor: '#18C08F' }}>
              <Users className="h-8 w-8 text-white" />
            </div>
            <div>
              <h3 className="text-2xl font-bold" style={{ color: '#1F2A37' }}>Connected Interns</h3>
              <p className="text-sm" style={{ color: '#5B667A' }}>Interns currently under your supervision</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium" style={{ color: '#5B667A' }}>Total:</span>
            <span className="text-lg font-bold" style={{ color: '#18C08F' }}>{connectedInterns.length}</span>
          </div>
        </div>
        
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ borderBottomColor: '#E3E8EE', borderBottomWidth: '2px' }}>
                <th className="text-left py-4 px-6 font-semibold" style={{ color: '#1F2A37' }}>Intern Details</th>
                <th className="text-left py-4 px-6 font-semibold" style={{ color: '#1F2A37' }}>Department</th>
                <th className="text-left py-4 px-6 font-semibold" style={{ color: '#1F2A37' }}>Student ID</th>
                <th className="text-left py-4 px-6 font-semibold" style={{ color: '#1F2A37' }}>Status</th>
                <th className="text-left py-4 px-6 font-semibold" style={{ color: '#1F2A37' }}>Progress</th>
                <th className="text-left py-4 px-6 font-semibold" style={{ color: '#1F2A37' }}>Last Active</th>
                <th className="text-left py-4 px-6 font-semibold" style={{ color: '#1F2A37' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {internsLoading ? (
                <tr>
                  <td colSpan="7" className="py-8 text-center">
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                      <span className="ml-2 text-gray-500">Loading connected interns...</span>
                    </div>
                  </td>
                </tr>
              ) : connectedInterns.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-8 text-center">
                    <div className="flex flex-col items-center justify-center space-y-3">
                      <Users className="h-12 w-12 text-gray-400" />
                      <div>
                        <p className="text-gray-500 text-sm font-medium">No connected interns found</p>
                        <p className="text-gray-400 text-xs mt-1">Interns will appear here once they accept your connection requests</p>
                      </div>
                    </div>
                  </td>
                </tr>
              ) : (
                connectedInterns.map((intern, index) => {
                  const avatarColor = avatarColors[index % avatarColors.length];
                  const statusColors = getStatusColors(intern.status);
                  
                  return (
                    <tr 
                      key={intern._id} 
                      style={{ borderBottomColor: '#E3E8EE', borderBottomWidth: '1px', cursor: 'pointer' }}
                      onClick={() => setSelectedIntern(intern)}
                      className="hover:bg-slate-50 transition-colors"
                    >
                      <td className="py-4 px-6">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold" style={{ backgroundColor: avatarColor }}>
                            {getInitials(intern.name)}
                          </div>
                          <div>
                            <p className="font-medium" style={{ color: '#1F2A37' }}>{intern.name}</p>
                            <p className="text-sm" style={{ color: '#9AA4B2' }}>{intern.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <span className="text-sm" style={{ color: '#5B667A' }}>{intern.department || 'Not specified'}</span>
                      </td>
                      <td className="py-4 px-6">
                        <span className="text-sm" style={{ color: '#5B667A' }}>{intern.studentId || 'N/A'}</span>
                      </td>
                      <td className="py-4 px-6">
                        <span className="px-3 py-1 rounded-full text-xs font-medium" style={{ backgroundColor: statusColors.bg, color: statusColors.color }}>
                          {intern.status}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center space-x-2">
                          <div className="w-24 bg-gray-200 rounded-full h-2">
                            <div 
                              className="h-2 rounded-full transition-all duration-300" 
                              style={{ 
                                backgroundColor: intern.attendanceProgress < 50 ? '#DC2626' : 
                                               intern.attendanceProgress <= 80 ? '#D97706' : '#059669',
                                width: `${intern.attendanceProgress}%` 
                              }}
                            ></div>
                          </div>
                          <span 
                            className="text-sm font-medium px-2 py-1 rounded-full text-xs"
                            style={{ 
                              backgroundColor: intern.attendanceProgress < 50 ? '#FEE2E2' : 
                                             intern.attendanceProgress <= 80 ? '#FEF3C7' : '#D1FAE5',
                              color: intern.attendanceProgress < 50 ? '#DC2626' : 
                                      intern.attendanceProgress <= 80 ? '#D97706' : '#059669'
                            }}
                          >
                            {intern.attendanceProgress === 0 ? '0%' : `${intern.attendanceProgress}%`}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <span className="text-sm" style={{ color: '#9AA4B2' }}>{intern.lastActiveFormatted}</span>
                      </td>
                      <td className="py-4 px-6">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteConnection(intern._id, intern.name);
                          }}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete connection"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Connection Confirmation Modal */}
      {deleteModal.isOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full mx-4 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-gradient-to-r from-red-500 to-red-600 p-2 rounded-lg">
                <AlertTriangle className="h-6 w-6 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Delete Connection</h3>
                <p className="text-sm text-gray-600">This action cannot be undone</p>
              </div>
            </div>
            
            <p className="text-gray-700 mb-6">
              Are you sure you want to delete connection with <strong>{deleteModal.internName}</strong>? 
              This will:
            </p>
            
            <ul className="text-sm text-gray-600 mb-6 space-y-2">
              <li className="flex items-start gap-2">
                <span className="text-red-500 mt-0.5">•</span>
                <span>Remove connection between you and this intern</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-red-500 mt-0.5">•</span>
                <span>Prevent intern from submitting daily diaries</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-red-500 mt-0.5">•</span>
                <span>Block intern from submitting leave requests</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-red-500 mt-0.5">•</span>
                <span>Lock all intern dashboard functionality</span>
              </li>
            </ul>
            
            <div className="flex gap-3">
              <button
                onClick={cancelDeleteConnection}
                className="flex-1 px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmDeleteConnection}
                className="flex-1 px-4 py-3 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white rounded-lg font-medium transition-colors"
              >
                Delete Connection
              </button>
            </div>
          </div>
        </div>
      )}

      <SupervisorOnboardingModal 
         isOpen={showOnboarding} 
         onClose={() => setShowOnboarding(false)} 
      />
    </div>
  );
}
