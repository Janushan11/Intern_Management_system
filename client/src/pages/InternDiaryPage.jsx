import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Textarea } from '../components/ui/textarea';
import { Label } from '../components/ui/label';
import { ChevronLeft, ChevronRight, Upload, Calendar, Clock, CheckCircle, AlertCircle, XCircle, FileText } from 'lucide-react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { submitDiaryEntry, getTodayStatus, getMySubmissions, getMyLeaveRequests, getMyConnectionStatus } from '../services/api';

export default function DailyDiaryEntry() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [currentCalendarDate, setCurrentCalendarDate] = useState(new Date());
  const [connectionStatus, setConnectionStatus] = useState('unknown');
  const [formData, setFormData] = useState({ 
    category: '', 
    description: '', 
    files: [], 
    otherDescription: '' 
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [todaySubmission, setTodaySubmission] = useState(null);
  const [submissionHistory, setSubmissionHistory] = useState({});
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [expandedImage, setExpandedImage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(null);

  const handleFileSelect = (files) => {
    const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/gif', 'image/webp', 'application/pdf'];
    const allowedExtensions = ['.png', '.jpg', '.jpeg', '.gif', '.webp', '.pdf'];
    const maxFileSize = 5 * 1024 * 1024;
    const maxFiles = 5;
    
    if (formData.files.length + files.length > maxFiles) {
      toast.error(`Maximum ${maxFiles} files allowed. You already have ${formData.files.length} file(s).`);
      return;
    }
    
    const newFiles = [];
    for (const file of files) {
      const fileExtension = '.' + file.name.split('.').pop().toLowerCase();
      if (!allowedTypes.includes(file.type) && !allowedExtensions.includes(fileExtension)) {
        toast.error(`File type not allowed: ${file.name}`);
        continue;
      }
      if (file.size > maxFileSize) {
        toast.error(`File too large: ${file.name}. Max size is 5MB.`);
        continue;
      }
      newFiles.push({
        name: file.name,
        size: `${(file.size / 1024).toFixed(1)} KB`,
        type: file.type,
        rawFile: file
      });
    }
    
    setFormData(prev => ({ ...prev, files: [...prev.files, ...newFiles] }));
    if (newFiles.length > 0) {
      toast.success(`${newFiles.length} file(s) added successfully`);
    }
  };

  const removeFile = (index) => {
    setFormData(prev => ({
      ...prev,
      files: prev.files.filter((_, i) => i !== index)
    }));
    toast.success('File removed');
  };

  const handleFileInputClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  useEffect(() => {
    fetchTodayStatus();
    fetchSubmissionHistory();
    fetchLeaveRequests();
    fetchConnectionStatus();
  }, []);

  const fetchConnectionStatus = async () => {
    try {
      const { data } = await getMyConnectionStatus();
      if (data && data.status) {
        setConnectionStatus(data.status);
      } else {
        setConnectionStatus('none');
      }
    } catch (error) {
      console.error('Error fetching connection status:', error);
      setConnectionStatus('error');
    }
  };

  const fetchTodayStatus = async () => {
    try {
      const { data } = await getTodayStatus();
      if (data.submitted) {
        const todayStr = new Date().toISOString().split('T')[0];
        setTodaySubmission({
          status: data.status,
          date: todayStr,
          submission: data.submission
        });
      }
    } catch (error) {
      console.error('Error fetching today status:', error);
    }
  };

  const fetchSubmissionHistory = async () => {
    try {
      const { data } = await getMySubmissions();
      const history = {};
      data.forEach(sub => {
        const date = new Date(sub.submittedDate);
        const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
        history[dateStr] = { status: sub.status, submission: sub };
      });
      setSubmissionHistory(history);
    } catch (error) {
      console.error('Error fetching submission history:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchLeaveRequests = async () => {
    try {
      const { data } = await getMyLeaveRequests();
      setLeaveRequests(data);
    } catch (error) {
      console.error('Error fetching leave requests:', error);
    }
  };

  const stats = useMemo(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth();
    const daysInM = new Date(y, m + 1, 0).getDate();
    
    const totalWorkingDays = Array.from({ length: daysInM }, (_, i) => i + 1).filter(day => {
      const date = new Date(y, m, day);
      return date.getDay() !== 0 && date.getDay() !== 6;
    }).length;

    const approvedSubmissions = Object.values(submissionHistory).filter(
      item => item.status === 'approved' || item.status === 'pending' || item.status === 'rejected'
    ).length;
    
    const leaveDays = Object.values(submissionHistory).filter(
      item => item.status === 'leave' || item.status === 'accepted-leave'
    ).length;

    const attendancePercentage = totalWorkingDays > 0 ? Math.round((approvedSubmissions / totalWorkingDays) * 100) : 0;
    
    return { attendancePercentage, daysCompleted: approvedSubmissions + leaveDays, totalWorkingDays };
  }, [submissionHistory]);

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
        start.setHours(0, 0, 0, 0);
        end.setHours(0, 0, 0, 0);
        current.setHours(0, 0, 0, 0);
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

  const handlePrevMonth = () => {
    setCurrentCalendarDate(new Date(currentCalendarDate.getFullYear(), currentCalendarDate.getMonth() - 1));
  };

  const handleNextMonth = () => {
    setCurrentCalendarDate(new Date(currentCalendarDate.getFullYear(), currentCalendarDate.getMonth() + 1));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const today = new Date();
    const localDateString = today.getFullYear() + '-' + 
                         String(today.getMonth() + 1).padStart(2, '0') + '-' + 
                         String(today.getDate()).padStart(2, '0');
    const submitDate = selectedDate || localDateString;
    
    if (submissionHistory[submitDate]) {
      toast.error(`You have already submitted work for ${submitDate}.`);
      return;
    }
    
    today.setHours(0, 0, 0, 0);
    const selected = new Date(submitDate);
    selected.setHours(0, 0, 0, 0);
    
    if (selected.getTime() !== today.getTime()) {
      toast.error('You can only submit work for today.');
      return;
    }
    
    if (formData.category === 'other' && !formData.otherDescription) {
      toast.error('Please provide manual entry when "Other" category is selected');
      return;
    }
    
    if (formData.category === 'other' && formData.otherDescription) {
      if (formData.otherDescription.trim().length < 3) {
        toast.error('Manual entry must be at least 3 characters long');
        return;
      }
      if (formData.otherDescription.length > 30) {
        toast.error('Manual entry cannot exceed 30 characters');
        return;
      }
    }
    
    if (!formData.category || (formData.category !== 'other' && !formData.description)) {
      toast.error('Please fill in all required fields');
      return;
    }
    
    if (connectionStatus !== 'accepted') {
      toast.error('You must be connected to a supervisor before submitting diary entries.');
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      const formDataToSend = new FormData();
      formDataToSend.append('category', formData.category);
      formDataToSend.append('description', formData.description);
      formDataToSend.append('otherDescription', formData.category === 'other' ? formData.otherDescription : '');
      formDataToSend.append('hoursWorked', '8');
      formDataToSend.append('submittedDate', submitDate);
      
      if (formData.files && formData.files.length > 0) {
        formData.files.forEach((file) => {
          if (file.rawFile) {
            formDataToSend.append('files', file.rawFile);
          }
        });
      }
      
      const { data } = await submitDiaryEntry(formDataToSend);
      
      setSubmissionHistory({ ...submissionHistory, [submitDate]: { status: 'pending' } });
      
      const todayStr = new Date().toISOString().split('T')[0];
      if (submitDate === todayStr) {
        setTodaySubmission({ status: 'pending', date: todayStr });
      }
      
      toast.success(`Work submitted successfully! It will be reviewed by your supervisor.`);
      setFormData({ category: '', description: '', files: [], otherDescription: '' });
      setSelectedDate(null);
    } catch (error) {
      console.error('Error submitting diary entry:', error);
      let errorMessage = 'Failed to submit diary entry';
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFileDrop = (e) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);
    handleFileSelect(files);
  };

  const monthName = currentCalendarDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  // Determine today's date string for comparisons
  const todayDateStr = new Date().toISOString().split('T')[0];
  const alreadySubmittedToday = !selectedDate && todaySubmission && todaySubmission.date === todayDateStr;

  return (
    <div className="p-6 space-y-8 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Daily Diary Entry</h1>
        <p className="text-gray-600">Track your daily progress and activities</p>
        <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium"
             style={{
               backgroundColor: connectionStatus === 'accepted' ? '#10b981' : 
                              connectionStatus === 'pending' ? '#f59e0b' : 
                              connectionStatus === 'none' ? '#ef4444' : '#6b7280',
               color: 'white'
             }}>
          <AlertCircle className="h-4 w-4" />
          Supervisor Connection: {connectionStatus === 'accepted' ? 'Connected' : 
                               connectionStatus === 'pending' ? 'Pending' : 
                               connectionStatus === 'none' ? 'Not Connected' : 'Unknown'}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        <Card className="bg-white border-none shadow-lg rounded-2xl hover:shadow-xl transition-shadow duration-300">
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <div>
              <CardTitle className="text-sm font-semibold text-gray-700">Monthly Attendance</CardTitle>
              <p className="text-xs text-gray-500 mt-1">Your presence this month</p>
            </div>
            <div className="bg-green-100 p-3 rounded-full">
              <Calendar className="h-5 w-5 text-green-600" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-center gap-6 text-2xl font-bold text-slate-800">
              {stats.attendancePercentage}%
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border-none shadow-lg rounded-2xl hover:shadow-xl transition-shadow duration-300">
          <CardHeader className="flex flex-row items-center justify-between pb-4">
            <div>
              <CardTitle className="text-sm font-semibold text-gray-700">Days Completed</CardTitle>
              <p className="text-xs text-gray-500 mt-1">This month</p>
            </div>
            <div className="bg-blue-100 p-3 rounded-full">
              <CheckCircle className="h-5 w-5 text-blue-600" />
            </div>
          </CardHeader>
          <CardContent className="text-center">
            <div className="text-5xl font-bold text-gray-800 mb-2">{stats.daysCompleted}</div>
            <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
              <Clock className="h-4 w-4" />
              <span>out of {stats.totalWorkingDays} days</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200 shadow-lg rounded-2xl hover:shadow-xl transition-all duration-300">
          <CardContent className="p-6 h-full flex flex-col items-center justify-center">
            <Button 
              className="w-full h-full min-h-[140px] bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white border-0 rounded-xl flex flex-col items-center gap-3 shadow-lg hover:shadow-xl transition-all duration-300"
              onClick={() => navigate('/intern/apply-leave')}
            >
              <div className="bg-white/20 p-3 rounded-lg">
                <Calendar className="h-8 w-8" />
              </div>
              <div>
                <span className="font-bold text-lg">Request a Leave</span>
                <p className="text-xs opacity-90 text-center">Click to apply</p>
              </div>
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Left: Progress Calendar */}
        <Card className="bg-white border-none shadow-lg rounded-2xl hover:shadow-xl transition-shadow duration-300">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between mb-4">
              <div>
                <CardTitle className="text-lg font-bold text-gray-800">Progress Calendar</CardTitle>
                <p className="text-sm text-gray-500 mt-1">Track your daily activities</p>
              </div>
              <div className="flex items-center gap-2 bg-gray-50 px-3 py-2 rounded-lg">
                <Button variant="ghost" size="sm" onClick={handlePrevMonth} className="h-8 w-8 p-0 hover:bg-gray-200">
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="text-sm font-medium text-gray-700 min-w-[120px] text-center">{monthName}</span>
                <Button variant="ghost" size="sm" onClick={handleNextMonth} className="h-8 w-8 p-0 hover:bg-gray-200">
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="bg-gray-50 p-4 rounded-xl">
              <p className="text-xs font-semibold text-gray-600 mb-3">STATUS LEGEND</p>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { color: 'bg-green-500', label: 'Approved' },
                  { color: 'bg-yellow-400', label: 'Pending' },
                  { color: 'bg-red-500', label: 'Rejected' },
                  { color: 'bg-gray-700', label: 'Leave Pending' },
                  { color: 'bg-purple-300', label: 'Leave Approved' },
                  { color: 'bg-orange-500', label: 'Missed' },
                ].map(({ color, label }) => (
                  <div key={label} className="flex items-center gap-2">
                    <div className={`w-4 h-4 rounded ${color} shadow-sm`}></div>
                    <span className="text-xs text-gray-700 font-medium">{label}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="grid grid-cols-7 gap-2 mb-3">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                <div key={day} className="text-center text-xs font-bold text-gray-600 py-2 bg-gray-50 rounded-lg">
                  {day}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-2">
              {calendarDays.map((item, index) => (
                <button
                  key={index}
                  className={`h-12 rounded-lg text-sm font-bold flex items-center justify-center transition-all duration-200 hover:scale-105 ${getStatusColor(item.status)} ${item.status !== 'weekend' && item.status !== 'empty' ? 'hover:shadow-md cursor-pointer' : ''}`}
                  disabled={item.status === 'weekend' || item.day === ''}
                  onClick={() => {
                    if (item.status === 'weekend' || item.day === '') return;
                    const today = new Date();
                    today.setHours(0, 0, 0, 0);
                    const clickedDate = new Date(item.dateStr);
                    clickedDate.setHours(0, 0, 0, 0);
                    if (item.dateStr) {
                      const submission = submissionHistory[item.dateStr]?.submission;
                      if (submission) {
                        setSelectedSubmission({...submission, clickedDate: item.dateStr});
                      } else if (clickedDate.getTime() === today.getTime()) {
                        setSelectedDate(item.dateStr);
                      }
                    }
                  }}
                >
                  {item.day}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Right: Add Work Form */}
        <Card className="bg-white border-none shadow-lg rounded-2xl hover:shadow-xl transition-shadow duration-300">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-3">
              <div className="bg-blue-100 p-2 rounded-lg">
                <FileText className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <CardTitle className="text-lg font-bold text-gray-800">
                  {selectedDate 
                    ? `Add Work for ${new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`
                    : alreadySubmittedToday
                      ? "Today's Submission" 
                      : "Add Today's Work"}
                </CardTitle>
                <p className="text-sm text-gray-500 mt-1">
                  {selectedDate
                    ? "Submit work for selected date"
                    : alreadySubmittedToday
                      ? "Your work has been submitted" 
                      : "Click a date in calendar or submit for today"}
                </p>
              </div>
            </div>
          </CardHeader>

          <CardContent>
            {/* Connection warning */}
            {connectionStatus !== 'accepted' && (
              <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-xl">
                <div className="flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-amber-800 mb-1">
                      {connectionStatus === 'none' ? 'No Supervisor Connection' : 
                       connectionStatus === 'pending' ? 'Connection Pending' : 
                       'Connection Status Unknown'}
                    </p>
                    <p className="text-xs text-amber-700 mb-3">
                      {connectionStatus === 'none' ? 'You need to connect with a supervisor before submitting diary entries.' :
                       connectionStatus === 'pending' ? 'Your connection request is pending supervisor approval.' :
                       'Unable to determine your connection status.'}
                    </p>
                    {connectionStatus === 'none' && (
                      <Button 
                        onClick={() => navigate('/connect-supervisor')}
                        className="h-8 px-4 bg-amber-600 hover:bg-amber-700 text-white text-xs font-medium rounded-lg"
                      >
                        Connect with Supervisor
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Already submitted today — show status */}
            {alreadySubmittedToday ? (
              <div className="text-center py-8">
                <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full mb-4 ${
                  todaySubmission.status === 'approved' ? 'bg-green-100' :
                  todaySubmission.status === 'rejected' ? 'bg-red-100' : 'bg-yellow-100'
                }`}>
                  {todaySubmission.status === 'approved' ? (
                    <CheckCircle className="h-8 w-8 text-green-600" />
                  ) : todaySubmission.status === 'rejected' ? (
                    <XCircle className="h-8 w-8 text-red-600" />
                  ) : (
                    <Clock className="h-8 w-8 text-yellow-600" />
                  )}
                </div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">
                  You submitted today's work!
                </h3>
                <p className="text-gray-600 mb-4">
                  Status: <span className={`font-medium ${
                    todaySubmission.status === 'approved' ? 'text-green-600' :
                    todaySubmission.status === 'rejected' ? 'text-red-600' : 'text-yellow-600'
                  }`}>
                    {todaySubmission.status === 'pending' ? 'Pending Review' : 
                     todaySubmission.status === 'approved' ? 'Approved' : 'Rejected'}
                  </span>
                </p>
                {todaySubmission.status === 'pending' && (
                  <p className="text-sm text-gray-500">
                    Your supervisor will review your submission soon.
                  </p>
                )}
              </div>
            ) : (
              /* Show form */
              <form onSubmit={handleSubmit} className="space-y-6">
                {selectedDate && (
                  <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                    <p className="text-sm text-blue-700 font-medium">
                      Submitting for: {new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                    </p>
                    <button 
                      type="button"
                      onClick={() => setSelectedDate(null)}
                      className="text-xs text-blue-500 hover:text-blue-700 mt-1"
                    >
                      Clear selection (submit for today instead)
                    </button>
                  </div>
                )}

                <div className="space-y-3">
                  <Label>Task Category <span className="text-red-500">*</span></Label>
                  <select 
                    data-testid="diary-category"
                    value={formData.category} 
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full h-12 bg-gray-50 border border-gray-200 hover:bg-gray-100 focus:border-blue-500 transition-colors rounded-lg px-4 font-medium text-gray-700"
                  >
                    <option value="" disabled>Select Category</option>
                    <option value="development">Development</option>
                    <option value="testing">Testing</option>
                    <option value="documentation">Documentation</option>
                    <option value="research">Research</option>
                    <option value="meeting">Meeting</option>
                    <option value="design">Design</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                {formData.category === 'other' && (
                  <div className="space-y-3 p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <Label htmlFor="otherDescription" className="text-sm font-semibold text-gray-700">
                      Manual Entry <span className="text-red-500">*</span>
                    </Label>
                    <Textarea
                      id="otherDescription"
                      value={formData.otherDescription || ''}
                      onChange={(e) => setFormData({ ...formData, otherDescription: e.target.value })}
                      placeholder="Describe your work..."
                      className="min-h-[80px] bg-white"
                    />
                    <p className="text-xs text-gray-500">{formData.otherDescription?.length || 0}/30 characters</p>
                  </div>
                )}

                <div className="space-y-3">
                  <Label htmlFor="description" className="text-sm font-semibold text-gray-700">
                    Detailed Description <span className="text-red-500">*</span>
                  </Label>
                  <Textarea
                    id="description"
                    placeholder="Describe what you worked on today..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="min-h-[140px] bg-gray-50"
                    maxLength={1000}
                  />
                  <p className="text-xs text-gray-500">{formData.description?.length || 0}/1000 characters</p>
                </div>

                <div className="space-y-3">
                  <Label className="text-sm font-semibold text-gray-700">Attachments</Label>
                  <p className="text-xs text-gray-500">Only PNG, JPG, JPEG, GIF, WEBP, PDF files allowed (Max 5MB)</p>
                  <div
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={handleFileDrop}
                    className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center bg-gray-50 hover:bg-blue-50 transition-colors"
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      accept=".png,.jpg,.jpeg,.gif,.webp,.pdf"
                      className="hidden"
                      onChange={(e) => {
                        const files = Array.from(e.target.files);
                        const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/gif', 'image/webp', 'application/pdf'];
                        const validFiles = files.filter(file => validTypes.includes(file.type) || file.name.match(/\.(png|jpg|jpeg|gif|webp|pdf)$/i));
                        if (validFiles.length !== files.length) {
                          toast.error('Only PNG, JPG, JPEG, GIF, WEBP, and PDF files are allowed');
                        }
                        if (validFiles.length > 0) {
                          handleFileSelect(validFiles);
                        }
                        e.target.value = '';
                      }}
                    />
                    <Upload className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                    <p className="text-sm font-medium text-gray-700">Drag & drop files here</p>
                    <p className="text-xs text-gray-500 mt-1">or click to browse (PNG, JPG, GIF, WEBP, PDF) - Max 5MB</p>
                    <button
                      type="button"
                      onClick={handleFileInputClick}
                      className="mt-3 px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      Choose Files
                    </button>
                  </div>
                  {formData.files.length > 0 && (
                    <div className="mt-2 space-y-1">
                      {formData.files.map((file, i) => (
                        <div key={i} className="flex items-center justify-between bg-green-50 p-2 rounded text-xs text-green-700">
                          <span>{file.name}</span>
                          <XCircle className="h-4 w-4 cursor-pointer hover:text-red-600" onClick={() => removeFile(i)} />
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <Button
                  type="submit"
                  data-testid="diary-submit"
                  disabled={isSubmitting}
                  className="w-full h-14 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold rounded-xl shadow-lg transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                      Submitting...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="h-5 w-5 mr-2" />
                      Submit Today's Work
                    </>
                  )}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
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

              <div className="space-y-4">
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
