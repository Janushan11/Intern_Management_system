import React, { useState, useEffect, useMemo } from 'react';
import { getInternSubmissionsAndLeaves, getInternAttendance } from '../../services/api';
import { 
  ArrowLeft, MessageSquare, Download, CheckCircle, Clock, 
  Mail, Phone, FileText, ChevronLeft, ChevronRight, XCircle 
} from 'lucide-react';
import { 
  LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer 
} from 'recharts';

// Helper to get initials
const getInitials = (name) => {
  if (!name) return 'UN';
  const parts = name.trim().split(' ');
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return name.substring(0, 2).toUpperCase();
};

const defaultTaskData = [
  { day: 'Mon', tasks: 4 },
  { day: 'Tue', tasks: 5 },
  { day: 'Wed', tasks: 3 },
  { day: 'Thu', tasks: 6 },
  { day: 'Fri', tasks: 5 },
];

const defaultHoursData = [
  { day: '1', hours: 8 },
  { day: '2', hours: 8.2 },
  { day: '3', hours: 8.5 },
  { day: '4', hours: 8.4 },
  { day: '5', hours: 8.7 },
  { day: '6', hours: 8.8 },
  { day: '7', hours: 9 },
];

const mockSkills = [
  { name: 'React', percent: 85 },
  { name: 'MongoDB', percent: 78 },
  { name: 'Express.js', percent: 90 },
];

export default function InternDetailPanel({ intern, onBack }) {
  const [notes, setNotes] = useState(
    intern.notes || "This is a private note section for the supervisor."
  );
  
  const [currentCalendarDate, setCurrentCalendarDate] = useState(new Date());
  const [submissionHistory, setSubmissionHistory] = useState({});
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [expandedImage, setExpandedImage] = useState(null);
  const [attendanceData, setAttendanceData] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [submissionsRes, attendanceRes] = await Promise.all([
          getInternSubmissionsAndLeaves(intern._id),
          getInternAttendance(intern._id)
        ]);
        
        const data = submissionsRes.data;
        const attData = attendanceRes.data;

        if (attData && attData.attendance) {
          setAttendanceData(attData.attendance);
        }

        const history = {};
        if (data.submissions) {
          data.submissions.forEach(sub => {
            const date = new Date(sub.submittedDate);
            const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
            history[dateStr] = { status: sub.status, submission: sub };
          });
        }
        setSubmissionHistory(history);
        if (data.leaveRequests) {
          setLeaveRequests(data.leaveRequests);
        }
      } catch (error) {
        console.error('Failed to fetch intern calendar details:', error);
      }
    };
    if (intern && intern._id) {
      fetchData();
    }
  }, [intern]);

  const calendarDays = useMemo(() => {
    const year = currentCalendarDate.getFullYear();
    const month = currentCalendarDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days = [];
    
    for (let i = 0; i < firstDay; i++) {
      days.push({ day: '', status: 'empty' });
    }
    
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const dayOfWeek = date.getDay();
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const submission = submissionHistory[dateStr];
      
      const leaveRequest = leaveRequests.find(lr => {
        const start = new Date(lr.startDate);
        const end = new Date(lr.endDate);
        const current = new Date(dateStr);
        start.setHours(0, 0, 0, 0); end.setHours(0, 0, 0, 0); current.setHours(0, 0, 0, 0);
        return current >= start && current <= end;
      });
      
      if (dayOfWeek === 0 || dayOfWeek === 6) {
        days.push({ day, status: 'weekend', dateStr });
      } else if (submission) {
        days.push({ day, status: submission.status, dateStr });
      } else if (leaveRequest && leaveRequest.status !== 'rejected') {
        days.push({ day, status: leaveRequest.status === 'approved' ? 'approved-leave' : 'pending-leave', dateStr, leaveRequest });
      } else {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const currentDate = new Date(year, month, day);
        currentDate.setHours(0, 0, 0, 0);
        days.push({ day, status: currentDate < today ? 'missed' : 'empty', dateStr });
      }
    }
    
    while (days.length < 42) {
      days.push({ day: '', status: 'empty' });
    }
    
    return days;
  }, [currentCalendarDate, submissionHistory, leaveRequests]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved': return 'bg-green-500 text-white';
      case 'pending': return 'bg-yellow-400 text-gray-800';
      case 'rejected': return 'bg-red-500 text-white';
      case 'approved-leave': return 'bg-purple-300 text-purple-900';
      case 'pending-leave': return 'bg-gray-700 text-white';
      case 'weekend': return 'bg-gray-100 text-gray-400 cursor-not-allowed';
      case 'empty': return 'bg-transparent border-none cursor-default';
      default: return 'bg-white text-gray-700 border border-gray-100 hover:bg-gray-50';
    }
  };

  const monthName = currentCalendarDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const name = intern.name || 'Unknown Intern';
  
  const attendanceRate = attendanceData ? attendanceData.attendancePercentage.toFixed(1) : (intern.attendanceProgress !== undefined ? intern.attendanceProgress : 0);
  const workingDaysCount = attendanceData ? attendanceData.totalWeekdays : 0;
  
  const universityId = intern.studentId || 'N/A';
  const department = intern.department || 'Not Specified';
  const email = intern.email || 'viraj.kosala@sliit.lk';
  const phone = intern.phone || '+94 77 123 4567';

  // Circle Math
  const circleRadius = 50;
  const circleCircumference = 2 * Math.PI * circleRadius;
  const circleStrokeOffset = circleCircumference - (attendanceRate / 100) * circleCircumference;

  return (
    <div className="space-y-6 pb-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Supervisor Panel</h1>
          <p className="text-sm text-slate-500 font-medium">Intern Performance Monitoring</p>
        </div>
        <button 
          onClick={onBack}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors shadow-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </button>
      </div>

      {/* Main Profile Info Header */}
      <div className="bg-white rounded-[1.5rem] border border-slate-100 shadow-sm p-6 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-6">
          <div className="w-24 h-24 rounded-full bg-slate-100 border-4 border-white shadow-md overflow-hidden flex items-center justify-center text-3xl font-bold text-slate-400">
            {intern.avatar ? (
              <img src={intern.avatar} alt={name} className="w-full h-full object-cover" />
            ) : (
              getInitials(name)
            )}
          </div>
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h2 className="text-2xl font-bold text-slate-900">{name}</h2>
              <span className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 text-emerald-600 rounded-full text-xs font-semibold border border-emerald-100">
                <CheckCircle className="w-3.5 h-3.5" /> Verified Connection
              </span>
            </div>
            <p className="text-sm text-slate-600 mb-1">
              <span className="font-semibold text-slate-800">University ID:</span> {universityId}
            </p>
            <p className="text-sm text-slate-600">
              <span className="font-semibold text-slate-800">Technical Department:</span> {department}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-sky-50 text-sky-600 hover:bg-sky-100 rounded-xl font-medium text-sm transition-colors border border-sky-100">
            <MessageSquare className="w-4 h-4" /> Send Message
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-slate-50 text-slate-700 hover:bg-slate-100 rounded-xl font-medium text-sm transition-colors border border-slate-200">
            <Download className="w-4 h-4" /> Export Reports
          </button>
        </div>
      </div>

      {/* 3 Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Attendance Rate */}
        <div className="bg-white rounded-[1.5rem] border border-slate-100 shadow-sm p-6 flex flex-col items-center">
          <h3 className="text-sm font-semibold text-slate-500 self-start mb-6">Attendance Rate</h3>
          
          <div className="relative w-40 h-40 flex items-center justify-center mb-4">
            <svg className="w-full h-full transform -rotate-90">
              <circle cx="80" cy="80" r={circleRadius} stroke="#f1f5f9" strokeWidth="12" fill="none" />
              <circle 
                cx="80" cy="80" r={circleRadius} 
                stroke="#10b981" strokeWidth="12" fill="none" 
                strokeDasharray={circleCircumference}
                strokeDashoffset={circleStrokeOffset}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            <div className="absolute flex flex-col items-center justify-center text-center">
              <span className="text-3xl font-bold text-emerald-500">{attendanceRate}%</span>
              <span className="text-xs font-semibold text-slate-400">Present</span>
            </div>
          </div>
          
          <p className="text-xs font-medium text-slate-400">Based on {workingDaysCount} working days</p>
        </div>

        {/* Completed Tasks */}
        <div className="bg-white rounded-[1.5rem] border border-slate-100 shadow-sm p-6 flex flex-col">
          <h3 className="text-sm font-semibold text-slate-500 mb-6">Completed Tasks</h3>
          <div className="flex-1 min-h-[160px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={intern.taskData || defaultTaskData} margin={{ top: 10, right: 10, bottom: 0, left: -20 }}>
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                <YAxis hide />
                <Tooltip cursor={{fill: '#f8fafc'}} />
                <Bar dataKey="tasks" fill="#0ea5e9" radius={[4, 4, 0, 0]} barSize={30} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Hours Worked */}
        <div className="bg-white rounded-[1.5rem] border border-slate-100 shadow-sm p-6 flex flex-col">
          <h3 className="text-sm font-semibold text-slate-500 mb-6">Hours Worked (Last 7 Days)</h3>
          <div className="flex-1 min-h-[160px] relative">
            <span className="absolute bottom-6 left-0 text-xs text-slate-400">8h</span>
            <span className="absolute bottom-6 right-0 text-xs text-slate-400">9h</span>
            <span className="absolute bottom-6 left-1/2 -translate-x-1/2 text-xs text-slate-400">8.5h</span>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={intern.hoursData || defaultHoursData} margin={{ top: 10, right: 10, bottom: 30, left: 10 }}>
                <Line type="monotone" dataKey="hours" stroke="#0ea5e9" strokeWidth={3} dot={{ r: 4, strokeWidth: 2, fill: '#fff', stroke: '#0ea5e9' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (Calendar) */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-[1.5rem] border border-slate-100 shadow-sm p-8">
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-lg font-bold text-slate-900">Progress Calendar</h3>
              <div className="flex items-center gap-4">
                <button onClick={() => setCurrentCalendarDate(new Date(currentCalendarDate.getFullYear(), currentCalendarDate.getMonth() - 1))} className="p-1 hover:bg-slate-100 rounded-md transition-colors"><ChevronLeft className="w-5 h-5 text-slate-500"/></button>
                <span className="font-bold text-slate-800">{monthName}</span>
                <button onClick={() => setCurrentCalendarDate(new Date(currentCalendarDate.getFullYear(), currentCalendarDate.getMonth() + 1))} className="p-1 hover:bg-slate-100 rounded-md transition-colors"><ChevronRight className="w-5 h-5 text-slate-500"/></button>
              </div>
            </div>

            {/* Legend */}
            <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-500 mb-8">
              <span className="flex items-center gap-1.5"><div className="w-3.5 h-3.5 rounded bg-emerald-500"></div> Approved</span>
              <span className="flex items-center gap-1.5"><div className="w-3.5 h-3.5 rounded bg-orange-300"></div> Pending</span>
              <span className="flex items-center gap-1.5"><div className="w-3.5 h-3.5 rounded bg-red-500"></div> Rejected</span>
              <span className="flex items-center gap-1.5"><div className="w-3.5 h-3.5 rounded bg-slate-600"></div> req Leave</span>
              <span className="flex items-center gap-1.5"><div className="w-3.5 h-3.5 rounded bg-indigo-300"></div> Accepted Leave</span>
              <span className="flex items-center gap-1.5"><div className="w-3.5 h-3.5 rounded bg-amber-500"></div> Missed</span>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-7 gap-4 text-center">
              {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => (
                <div key={d} className="text-sm font-semibold text-slate-400 mb-2">{d}</div>
              ))}
              
              {calendarDays.map((item, i) => (
                <button
                  key={i} 
                  className={`aspect-square flex items-center justify-center rounded-xl text-sm font-bold transition-all duration-200 ${item.day !== '' ? getStatusColor(item.status) + ' shadow-sm' : 'bg-transparent shadow-none'} ${item.status !== 'weekend' && item.day !== '' ? 'hover:shadow-md cursor-pointer hover:scale-105' : ''}`}
                  disabled={item.status === 'weekend' || item.day === ''}
                  onClick={() => {
                    if (item.status === 'weekend' || item.day === '') return;
                    if (item.dateStr) {
                      const submission = submissionHistory[item.dateStr]?.submission;
                      if (submission) {
                        setSelectedSubmission({...submission, clickedDate: item.dateStr});
                      }
                    }
                  }}
                >
                  {item.day}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column (Stacked Cards) */}
        <div className="flex flex-col gap-6">
          {/* Contact Details */}
          <div className="bg-white rounded-[1.5rem] border border-slate-100 shadow-sm p-6">
            <h3 className="text-sm font-bold text-slate-900 mb-4">Contact Details</h3>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-sky-500 mt-1" />
                <div>
                  <span className="text-xs text-slate-400 font-medium uppercase tracking-wider block">Email</span>
                  <a href={`mailto:${email}`} className="text-sm font-semibold text-slate-800 hover:text-sky-600 transition-colors">{email}</a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-sky-500 mt-1" />
                <div>
                  <span className="text-xs text-slate-400 font-medium uppercase tracking-wider block">Phone</span>
                  <a href={`tel:${phone.replace(/\s+/g,'')}`} className="text-sm font-semibold text-slate-800 hover:text-sky-600 transition-colors">{phone}</a>
                </div>
              </div>
            </div>
          </div>

          {/* Technical Skill Tree */}
          <div className="bg-white rounded-[1.5rem] border border-slate-100 shadow-sm p-6">
            <h3 className="text-sm font-bold text-slate-900 mb-6">Technical Skill Tree</h3>
            <div className="space-y-5">
              {(intern.skills || mockSkills).map(skill => (
                <div key={skill.name}>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-semibold text-slate-800">{skill.name}</span>
                    <span className="text-xs font-bold text-slate-400">{skill.percent}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-sky-400 rounded-full" style={{ width: `${skill.percent}%` }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Private Notes */}
          <div className="bg-slate-50 flex-1 rounded-[1.5rem] border border-slate-100 shadow-inner p-6 flex flex-col">
            <h3 className="text-sm font-bold text-slate-900 mb-4">Private Supervisor Notes</h3>
            <textarea 
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="flex-1 w-full bg-transparent border-none resize-none focus:ring-0 p-0 text-sm font-medium text-slate-600 leading-relaxed placeholder:text-slate-400"
              placeholder="Add your private notes about this intern here..."
            />
          </div>
        </div>
      </div>

      {/* Submission Details Modal */}
      {selectedSubmission && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[80vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-800">
                  {selectedSubmission.clickedDate 
                    ? new Date(selectedSubmission.clickedDate + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
                    : new Date(selectedSubmission.submittedDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </h3>
                <button
                  onClick={() => setSelectedSubmission(null)}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <XCircle className="h-6 w-6 text-gray-500" />
                </button>
              </div>

              <div className="mb-4">
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                  selectedSubmission.status === 'approved' ? 'bg-green-100 text-green-700' :
                  selectedSubmission.status === 'rejected' ? 'bg-red-100 text-red-700' :
                  'bg-yellow-100 text-yellow-700'
                }`}>
                  {selectedSubmission.status.charAt(0).toUpperCase() + selectedSubmission.status.slice(1)}
                </span>
              </div>

              <div className="space-y-4 text-left">
                <div>
                  <p className="text-sm font-semibold text-gray-600 mb-1">Category:</p>
                  <p className="text-gray-800 capitalize">{selectedSubmission.category}</p>
                </div>

                {selectedSubmission.otherDescription && (
                  <div>
                    <p className="text-sm font-semibold text-gray-600 mb-1">Other Description:</p>
                    <p className="text-gray-800">{selectedSubmission.otherDescription}</p>
                  </div>
                )}

                <div>
                  <p className="text-sm font-semibold text-gray-600 mb-1">Description:</p>
                  <p className="text-gray-800">{selectedSubmission.description}</p>
                </div>

                {selectedSubmission.files && selectedSubmission.files.length > 0 && (
                  <div>
                    <p className="text-sm font-semibold text-gray-600 mb-2">Attachments:</p>
                    <div className="flex flex-wrap gap-2">
                      {selectedSubmission.files.map((file, index) => (
                        <div key={index} className="space-y-2">
                          <button
                            onClick={() => setExpandedImage(expandedImage === index ? null : index)}
                            className="flex items-center space-x-2 px-3 py-2 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 transition-colors"
                          >
                            <FileText className="h-4 w-4 text-gray-400" />
                            <span className="text-sm text-gray-700">{file.name}</span>
                            <span className="text-xs text-gray-500">({file.size})</span>
                          </button>
                          {expandedImage === index && file.data && (
                            <div className="mt-2 p-2 bg-gray-50 rounded-lg border border-gray-200">
                              {file.type?.startsWith('image/') ? (
                                <img src={file.data} alt={file.name} className="max-w-full h-auto max-h-64 rounded-lg" />
                              ) : (
                                <a href={file.data} download={file.name} className="flex items-center space-x-2 text-blue-600 hover:text-blue-800">
                                  <FileText className="h-5 w-5" />
                                  <span>Download {file.name}</span>
                                </a>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {selectedSubmission.supervisorFeedback && (
                  <div>
                    <p className="text-sm font-semibold text-gray-600 mb-1">Supervisor Feedback:</p>
                    <p className="text-gray-800 bg-gray-50 p-3 rounded-lg">{selectedSubmission.supervisorFeedback}</p>
                  </div>
                )}

                <div className="pt-4 border-t border-gray-200">
                  <p className="text-sm text-gray-500">
                    Submitted at {new Date(selectedSubmission.submittedDate).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
