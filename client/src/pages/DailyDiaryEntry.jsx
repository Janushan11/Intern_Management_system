import React, { useState, useMemo, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Textarea } from '../components/ui/textarea';
import { Label } from '../components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import { ChevronLeft, ChevronRight, Upload, Calendar, Clock, CheckCircle, AlertCircle, XCircle, FileText } from 'lucide-react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { submitDiaryEntry, getTodayStatus, getMySubmissions, getMyLeaveRequests } from '../services/api';

export default function DailyDiaryEntry() {
  const navigate = useNavigate();
  const [currentCalendarDate, setCurrentCalendarDate] = useState(new Date());
  const [formData, setFormData] = useState({ 
    category: '', 
    description: '', 
    files: [], 
    otherDescription: '' 
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Track today's submission status
  const [todaySubmission, setTodaySubmission] = useState(null);
  const [submissionHistory, setSubmissionHistory] = useState({});
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [expandedImage, setExpandedImage] = useState(null);
  const [loading, setLoading] = useState(true);

  // Helper function to convert file to base64
  const fileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });
  };

  // Handle file selection with base64 conversion
  const handleFileSelect = async (files) => {
    const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'application/pdf'];
    const allowedExtensions = ['.png', '.jpg', '.jpeg', '.pdf'];
    const maxFileSize = 500 * 1024; // 500KB max to stay well under MongoDB limits
    
    const newFiles = [];
    for (const file of files) {
      const fileExtension = '.' + file.name.split('.').pop().toLowerCase();
      
      // Check file type
      if (!allowedTypes.includes(file.type) && !allowedExtensions.includes(fileExtension)) {
        toast.error(`File type not allowed: ${file.name}`);
        continue;
      }
      
      // Check file size - max 1MB
      if (file.size > maxFileSize) {
        toast.error(`File too large: ${file.name}. Max size is 500KB.`);
        continue;
      }
      
      try {
        const base64 = await fileToBase64(file);
        newFiles.push({
          name: file.name,
          size: `${(file.size / 1024).toFixed(1)} KB`,
          type: file.type,
          data: base64
        });
      } catch (error) {
        toast.error(`Failed to process ${file.name}`);
      }
    }
    setFormData(prev => ({ ...prev, files: [...prev.files, ...newFiles] }));
    if (newFiles.length > 0) {
      toast.success(`${newFiles.length} file(s) added`);
    }
  };

  const [selectedDate, setSelectedDate] = useState(null); // Track selected date for submission

  // Fetch today's submission status and history on load
  useEffect(() => {
    fetchTodayStatus();
    fetchSubmissionHistory();
    fetchLeaveRequests();
  }, []);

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
        // Convert UTC date to local date string to avoid timezone issues
        const date = new Date(sub.submittedDate);
        const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
        history[dateStr] = { 
          status: sub.status,
          submission: sub
        };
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

  // Dynamic Stats Calculation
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

  // --- DYNAMIC CALENDAR GENERATION ---
  const calendarDays = useMemo(() => {
    const year = currentCalendarDate.getFullYear();
    const month = currentCalendarDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay(); // Day of week for 1st of month
    const daysInMonth = new Date(year, month + 1, 0).getDate(); // Total days in month
    const days = [];
    
    // Add empty cells before first day of month
    for (let i = 0; i < firstDay; i++) {
      days.push({ day: '', status: 'empty' });
    }
    
    // Add days for the month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(year, month, day);
      const dayOfWeek = date.getDay();
      // Use local date string to avoid UTC timezone issues
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      
      // Check if there's a submission for this day
      const submission = submissionHistory[dateStr];
      
      // Check if there's a leave request for this date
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
        // Show submission status on calendar
        days.push({ day, status: submission.status, dateStr });
      } else if (leaveRequest && leaveRequest.status !== 'rejected') {
        // Show leave request status - 'pending' or 'approved' only (not rejected)
        days.push({ day, status: leaveRequest.status === 'approved' ? 'approved-leave' : 'pending-leave', dateStr, leaveRequest });
      } else {
        // Check if this is a past day without submission - mark as missed
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const currentDate = new Date(year, month, day);
        currentDate.setHours(0, 0, 0, 0);
        
        if (currentDate < today) {
          days.push({ day, status: 'missed', dateStr });
        } else {
          days.push({ day, status: 'empty', dateStr });
        }
      }
    }
    
    // Add empty cells to complete the month grid (42 cells total)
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
    
    // Determine which date to submit for
    const submitDate = selectedDate || new Date().toISOString().split('T')[0];
    
    // Check if already submitted for this date
    if (submissionHistory[submitDate]) {
      toast.error(`You have already submitted work for ${submitDate}.`);
      return;
    }
    
    // Only allow submission for TODAY - block past and future dates
    const today = new Date();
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
    
    setIsSubmitting(true);
    
    try {
      // Submit to backend with specific date
      const submissionData = {
        category: formData.category,
        description: formData.description,
        otherDescription: formData.category === 'other' ? formData.otherDescription : '',
        hoursWorked: 8,
        submittedDate: submitDate, // Pass the selected date
        files: formData.files // Now includes name, size, type, and data (base64)
      };
      
      const { data } = await submitDiaryEntry(submissionData);
      
      // Save submission with pending status for the selected date
      setSubmissionHistory({ ...submissionHistory, [submitDate]: { status: 'pending' } });
      
      // If submitting for today, also update todaySubmission
      const todayStr = new Date().toISOString().split('T')[0];
      if (submitDate === todayStr) {
        setTodaySubmission({ status: 'pending', date: todayStr });
      }
      
      toast.success(`Work submitted successfully for ${submitDate}! It will be reviewed by your supervisor.`);
      setFormData({ category: '', description: '', files: [], otherDescription: '' });
      setSelectedDate(null); // Clear selected date
    } catch (error) {
      console.error('Error submitting diary entry:', error);
      toast.error(error.response?.data?.message || 'Failed to submit diary entry');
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

  return (
    <div className="p-6 space-y-8 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
      {/* Header Section */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Daily Diary Entry</h1>
        <p className="text-gray-600">Track your daily progress and activities</p>
      </div>

      {/* Top Stats Cards */}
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
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-green-500 shadow-sm"></div>
                  <span className="text-xs text-gray-700 font-medium">Approved</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-yellow-400 shadow-sm"></div>
                  <span className="text-xs text-gray-700 font-medium">Pending</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-red-500 shadow-sm"></div>
                  <span className="text-xs text-gray-700 font-medium">Rejected</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-gray-700 shadow-sm"></div>
                  <span className="text-xs text-gray-700 font-medium">Leave Pending</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-purple-300 shadow-sm"></div>
                  <span className="text-xs text-gray-700 font-medium">Leave Approved</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-orange-500 shadow-sm"></div>
                  <span className="text-xs text-gray-700 font-medium">Missed</span>
                </div>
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
                    
                    // Only allow form for TODAY - not past days
                    const today = new Date();
                    today.setHours(0, 0, 0, 0);
                    const clickedDate = new Date(item.dateStr);
                    clickedDate.setHours(0, 0, 0, 0);
                    
                    if (item.dateStr) {
                      const submission = submissionHistory[item.dateStr]?.submission;
                      if (submission) {
                        // Show submission details modal for any day with submission
                        setSelectedSubmission({...submission, clickedDate: item.dateStr});
                      } else if (clickedDate.getTime() === today.getTime()) {
                        // Only allow form for TODAY
                        setSelectedDate(item.dateStr);
                      }
                      // If past day without submission, do nothing (missed day)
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
                    : todaySubmission && todaySubmission.date === new Date().toISOString().split('T')[0] 
                      ? "Today's Submission" 
                      : "Add Today's Work"}
                </CardTitle>
                <p className="text-sm text-gray-500 mt-1">
                  {selectedDate
                    ? "Submit work for selected date"
                    : todaySubmission && todaySubmission.date === new Date().toISOString().split('T')[0] 
                      ? "Your work has been submitted" 
                      : "Click a date in calendar or submit for today"}
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {/* Show submission status if today is submitted and no date selected */}
            {!selectedDate && todaySubmission && todaySubmission.date === new Date().toISOString().split('T')[0] ? (
              <div className="text-center py-8">
                <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full mb-4 ${
                  todaySubmission.status === 'approved' ? 'bg-green-100' :
                  todaySubmission.status === 'rejected' ? 'bg-red-100' :
                  'bg-yellow-100'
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
                  You submitted today&apos;s work!
                </h3>
                <p className="text-gray-600 mb-4">
                  Status: <span className={`font-medium ${
                    todaySubmission.status === 'approved' ? 'text-green-600' :
                    todaySubmission.status === 'rejected' ? 'text-red-600' :
                    'text-yellow-600'
                  }`}>
                    {todaySubmission.status === 'pending' ? 'Pending Review' : 
                     todaySubmission.status === 'approved' ? 'Approved' : 'Rejected'}
                  </span>
                </p>
                {todaySubmission.status === 'pending' && (
                  <p className="text-sm text-gray-500">
                    Your supervisor will review your submission soon. Check the calendar for updates.
                  </p>
                )}
              </div>
            ) : (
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
                <Select value={formData.category} onValueChange={(v) => setFormData({ ...formData, category: v })}>
                  <SelectTrigger className="w-full h-12 bg-gray-50 border-gray-200 hover:bg-gray-100 focus:border-blue-500 transition-colors">
                    <SelectValue placeholder="Select Category" />
                  </SelectTrigger>
                  <SelectContent className="bg-white border-gray-200 shadow-lg">
                    <SelectItem value="development">💻 Development</SelectItem>
                    <SelectItem value="testing">🧪 Testing</SelectItem>
                    <SelectItem value="documentation">📚 Documentation</SelectItem>
                    <SelectItem value="research">🔍 Research</SelectItem>
                    <SelectItem value="meeting">👥 Meeting</SelectItem>
                    <SelectItem value="design">🎨 Design</SelectItem>
                    <SelectItem value="other">📋 Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {formData.category === 'other' && (
                <div className="space-y-3 mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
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
                <p className="text-xs text-gray-500">Only PNG, JPG, JPEG, PDF files allowed (Max 500KB)</p>
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleFileDrop}
                  onClick={() => document.getElementById('file-upload').click()}
                  className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center bg-gray-50 hover:bg-blue-50 transition-colors cursor-pointer"
                >
                  <input
                    type="file"
                    id="file-upload"
                    multiple
                    accept=".png,.jpg,.jpeg,.pdf"
                    className="hidden"
                    onChange={(e) => {
                      const files = Array.from(e.target.files);
                      const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'application/pdf'];
                      const validFiles = files.filter(file => validTypes.includes(file.type) || file.name.match(/\.(png|jpg|jpeg|pdf)$/i));
                      if (validFiles.length !== files.length) {
                        toast.error('Only PNG, JPG, JPEG, and PDF files are allowed');
                      }
                      if (validFiles.length > 0) {
                        handleFileSelect(validFiles);
                      }
                    }}
                  />
                  <Upload className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                  <p className="text-sm font-medium text-gray-700">Drag & drop files here</p>
                  <p className="text-xs text-gray-500 mt-1">or click to browse (PNG, JPG, PDF)</p>
                </div>
                {formData.files.length > 0 && (
                  <div className="mt-2 space-y-1">
                    {formData.files.map((file, i) => (
                      <div key={i} className="flex items-center justify-between bg-green-50 p-2 rounded text-xs text-green-700">
                        <span>{file.name}</span>
                        <XCircle className="h-4 w-4 cursor-pointer" onClick={() => setFormData({...formData, files: formData.files.filter((_, idx) => idx !== i)})} />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <Button type="submit" className="w-full h-14 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold rounded-xl shadow-lg transition-all active:scale-95">
                <CheckCircle className="h-5 w-5 mr-2" />
                Submit Today's Work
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
              {/* Header with close button */}
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-800">
                  {selectedSubmission.clickedDate 
                    ? new Date(selectedSubmission.clickedDate + 'T00:00:00').toLocaleDateString('en-US', { 
                        weekday: 'long', 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })
                    : new Date(selectedSubmission.submittedDate).toLocaleDateString('en-US', { 
                        weekday: 'long', 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })}
                </h3>
                <button
                  onClick={() => setSelectedSubmission(null)}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                >
                  <XCircle className="h-6 w-6 text-gray-500" />
                </button>
              </div>

              {/* Status Badge */}
              <div className="mb-4">
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                  selectedSubmission.status === 'approved' ? 'bg-green-100 text-green-700' :
                  selectedSubmission.status === 'rejected' ? 'bg-red-100 text-red-700' :
                  'bg-yellow-100 text-yellow-700'
                }`}>
                  {selectedSubmission.status.charAt(0).toUpperCase() + selectedSubmission.status.slice(1)}
                </span>
              </div>

              {/* Details */}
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

                {/* Files */}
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
                                <img
                                  src={file.data}
                                  alt={file.name}
                                  className="max-w-full h-auto max-h-64 rounded-lg"
                                />
                              ) : (
                                <a
                                  href={file.data}
                                  download={file.name}
                                  className="flex items-center space-x-2 text-blue-600 hover:text-blue-800"
                                >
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

                {/* Supervisor Feedback */}
                {selectedSubmission.supervisorFeedback && (
                  <div>
                    <p className="text-sm font-semibold text-gray-600 mb-1">Supervisor Feedback:</p>
                    <p className="text-gray-800 bg-gray-50 p-3 rounded-lg">{selectedSubmission.supervisorFeedback}</p>
                  </div>
                )}

                {/* Submitted Time */}
                <div className="pt-4 border-t border-gray-200">
                  <p className="text-sm text-gray-500">
                    Submitted at {new Date(selectedSubmission.submittedDate).toLocaleTimeString('en-US', {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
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