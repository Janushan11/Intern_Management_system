import React, { useState, useMemo } from 'react';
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

export default function DailyDiaryEntry() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [formData, setFormData] = useState({ 
    category: '', 
    description: '', 
    files: [], 
    otherDescription: '' 
  });

  // Demo data for empty calendar
  const attendanceData = {
    present: 0,
    daysCompleted: 0,
    totalDays: 0
  };

  // --- DYNAMIC CALENDAR GENERATION ---
  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay(); // Day of week for 1st of month
    const daysInMonth = new Date(year, month + 1, 0).getDate(); // Total days in month
    const days = [];
    
    // Add empty cells before first day of month
    for (let i = 0; i < firstDay; i++) {
      days.push({ day: '', status: 'empty' });
    }
    
    // Add days for the month
    for (let day = 1; day <= daysInMonth; day++) {
      const currentDate = new Date(year, month, day);
      const dayOfWeek = currentDate.getDay();
      
      if (dayOfWeek === 0 || dayOfWeek === 6) {
        days.push({ day, status: 'weekend' });
      } else {
        days.push({ day, status: 'empty' });
      }
    }
    
    // Add empty cells to complete the month grid (42 cells total)
    while (days.length < 42) {
      days.push({ day: '', status: 'empty' });
    }
    
    return days;
  }, [currentMonth]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved': return 'bg-green-500 text-white';
      case 'pending': return 'bg-yellow-400 text-gray-800';
      case 'rejected': return 'bg-red-500 text-white';
      case 'weekend': return 'bg-gray-100 text-gray-400 cursor-not-allowed';
      case 'empty': return 'bg-transparent border-none cursor-default';
      default: return 'bg-white text-gray-700 border border-gray-100 hover:bg-gray-50';
    }
  };

  const handlePrevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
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
    
    toast.success('Today\'s work submitted successfully!');
    setFormData({ category: '', description: '', files: [], otherDescription: '' });
  };

  const handleFileDrop = (e) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files);
    setFormData({ ...formData, files: [...formData.files, ...files] });
    toast.success(`${files.length} file(s) added`);
  };

  const monthName = currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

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
               {attendanceData.present}%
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
            <div className="text-5xl font-bold text-gray-800 mb-2">{attendanceData.daysCompleted}</div>
            <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
              <Clock className="h-4 w-4" />
              <span>out of {attendanceData.totalDays} days</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200 shadow-lg rounded-2xl hover:shadow-xl transition-all duration-300">
          <CardContent className="p-6 h-full flex flex-col items-center justify-center">
            <Button 
              className="w-full h-full min-h-[140px] bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white border-0 rounded-xl flex flex-col items-center gap-3 shadow-lg hover:shadow-xl transition-all duration-300"
              onClick={() => toast.info('Leave request feature coming soon!')}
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
                  <div className="w-4 h-4 rounded bg-gray-300 shadow-sm"></div>
                  <span className="text-xs text-gray-700 font-medium">Request Leave</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded bg-gray-400 shadow-sm"></div>
                  <span className="text-xs text-gray-700 font-medium">Accepted Leave</span>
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
                    if (item.status !== 'weekend' && item.status !== 'empty') {
                      const statusText = item.status === 'leave' ? 'Request Leave' : item.status.charAt(0).toUpperCase() + item.status.slice(1);
                      toast.info(`Day ${item.day}: ${statusText}`);
                    }
                  }}
                >
                  {item.day}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Right: Add Today's Work Form */}
        <Card className="bg-white border-none shadow-lg rounded-2xl hover:shadow-xl transition-shadow duration-300">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-3">
              <div className="bg-blue-100 p-2 rounded-lg">
                <FileText className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <CardTitle className="text-lg font-bold text-gray-800">Add Today&apos;s Work</CardTitle>
                <p className="text-sm text-gray-500 mt-1">Log your daily activities</p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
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
                />
              </div>

              <div className="space-y-3">
                <Label className="text-sm font-semibold text-gray-700">Attachments (optional)</Label>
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
                    className="hidden"
                    onChange={(e) => {
                      const files = Array.from(e.target.files);
                      if (files.length > 0) {
                        setFormData({ ...formData, files: [...formData.files, ...files] });
                        toast.success(`${files.length} file(s) selected`);
                      }
                    }}
                  />
                  <Upload className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                  <p className="text-sm font-medium text-gray-700">Drag & drop files here</p>
                  <p className="text-xs text-gray-500 mt-1">or click to browse</p>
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
          </CardContent>
        </Card>
      </div>
    </div>
  );
}