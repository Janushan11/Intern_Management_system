import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { toast } from 'sonner';
import { submitLeaveRequest, getMyLeaveRequests } from '../services/api';
import { ArrowLeft, Calendar, Info, CheckCircle, XCircle, Clock3, Briefcase, GraduationCap, Heart, Home, MapPin, FileText, Send } from 'lucide-react';

const leaveTypes = [
  { value: 'personal', label: 'Personal Leave', icon: MapPin, color: 'bg-blue-500', bgColor: 'bg-blue-50', textColor: 'text-blue-700', borderColor: 'border-blue-200' },
  { value: 'work_from_home', label: 'Work From Home', icon: Home, color: 'bg-emerald-500', bgColor: 'bg-emerald-50', textColor: 'text-emerald-700', borderColor: 'border-emerald-200' },
  { value: 'academic', label: 'Academic Leave', icon: GraduationCap, color: 'bg-indigo-500', bgColor: 'bg-indigo-50', textColor: 'text-indigo-700', borderColor: 'border-indigo-200' },
  { value: 'medical', label: 'Medical Leave', icon: Heart, color: 'bg-rose-500', bgColor: 'bg-rose-50', textColor: 'text-rose-700', borderColor: 'border-rose-200' },
  { value: 'casual', label: 'Casual Leave', icon: Briefcase, color: 'bg-amber-500', bgColor: 'bg-amber-50', textColor: 'text-amber-700', borderColor: 'border-amber-200' },
  { value: 'other', label: 'Other', icon: FileText, color: 'bg-gray-500', bgColor: 'bg-gray-50', textColor: 'text-gray-700', borderColor: 'border-gray-200' },
];

const getStatusConfig = (status) => {
  switch (status) {
    case 'approved':
      return { 
        icon: CheckCircle, 
        bg: 'bg-emerald-100', 
        text: 'text-emerald-700',
        border: 'border-emerald-200',
        label: 'Approved'
      };
    case 'rejected':
      return { 
        icon: XCircle, 
        bg: 'bg-rose-100', 
        text: 'text-rose-700',
        border: 'border-rose-200',
        label: 'Rejected'
      };
    default:
      return { 
        icon: Clock3, 
        bg: 'bg-amber-100', 
        text: 'text-amber-700',
        border: 'border-amber-200',
        label: 'Pending'
      };
  }
};

export default function ApplyLeave() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    leaveType: '',
    startDate: '',
    endDate: '',
    reason: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [myRequests, setMyRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyRequests();
  }, []);

  const fetchMyRequests = async () => {
    try {
      const { data } = await getMyLeaveRequests();
      setMyRequests(data);
    } catch (error) {
      console.error('Error fetching leave requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateTotalDays = () => {
    if (!formData.startDate || !formData.endDate) return 0;
    const start = new Date(formData.startDate);
    const end = new Date(formData.endDate);
    const diffTime = Math.abs(end - start);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const totalDays = calculateTotalDays();
    
    if (!formData.leaveType || !formData.startDate || !formData.endDate || !formData.reason.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }

    // Validate start date must be after today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const startDate = new Date(formData.startDate);
    startDate.setHours(0, 0, 0, 0);
    
    if (startDate <= today) {
      toast.error('Start date must be tomorrow or later');
      return;
    }

    // Validate maximum 14 days (2 weeks)
    if (totalDays > 14) {
      toast.error('Maximum leave duration is 14 days (2 weeks)');
      return;
    }

    if (totalDays <= 0) {
      toast.error('End date must be after start date');
      return;
    }

    setIsSubmitting(true);
    try {
      await submitLeaveRequest({
        ...formData,
        totalDays
      });
      toast.success('Leave request submitted successfully!');
      setFormData({ leaveType: '', startDate: '', endDate: '', reason: '' });
      fetchMyRequests();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit leave request');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (dateStr) => new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  // Get tomorrow's date for min attribute (format: YYYY-MM-DD)
  const getTomorrowDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  // Get max end date (14 days from start date)
  const getMaxEndDate = () => {
    if (!formData.startDate) return '';
    const maxDate = new Date(formData.startDate);
    maxDate.setDate(maxDate.getDate() + 13); // 14 days total including start date
    return maxDate.toISOString().split('T')[0];
  };

  const tomorrowDate = getTomorrowDate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-6">
      <div className="max-w-5xl mx-auto">
        {/* Header Section */}
        <div className="mb-8">
          <Button 
            variant="ghost" 
            onClick={() => navigate('/daily-diary-entry')} 
            className="mb-4 text-gray-600 hover:text-gray-900 hover:bg-white/50"
          >
            <ArrowLeft className="h-4 w-4 mr-2" /> Back to Dashboard
          </Button>
          
          <div className="bg-gradient-to-r from-emerald-600 to-green-600 rounded-2xl p-8 text-white shadow-xl">
            <h1 className="text-4xl font-bold mb-2">Apply for Leave</h1>
            <p className="text-indigo-100 text-lg">Submit your leave request for supervisor approval</p>
          </div>
        </div>

        <div className="grid lg:grid-cols-5 gap-6">
          {/* Form Section */}
          <Card className="lg:col-span-3 shadow-lg border-0 overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-100 py-6">
              <CardTitle className="flex items-center gap-2 text-xl text-gray-800">
                <Calendar className="h-5 w-5 text-indigo-600" />
                Leave Application Form
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Leave Type Cards */}
                <div>
                  <Label className="text-sm font-semibold text-gray-700 mb-3 block">Select Leave Type <span className="text-red-500">*</span></Label>
                  <div className="grid grid-cols-2 gap-3">
                    {leaveTypes.map((type) => {
                      const Icon = type.icon;
                      const isSelected = formData.leaveType === type.value;
                      return (
                        <button
                          key={type.value}
                          type="button"
                          onClick={() => setFormData({...formData, leaveType: type.value})}
                          className={`p-4 rounded-xl border-2 transition-all duration-200 flex flex-col items-center gap-2 ${
                            isSelected 
                              ? `${type.bgColor} ${type.borderColor} ${type.textColor} border-current shadow-md transform scale-[1.02]` 
                              : 'bg-white border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-gray-600'
                          }`}
                        >
                          <div className={`p-2 rounded-lg ${isSelected ? type.color : 'bg-gray-200'}`}>
                            <Icon className={`h-5 w-5 ${isSelected ? 'text-white' : 'text-gray-500'}`} />
                          </div>
                          <span className="text-sm font-medium">{type.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Date Selection */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold text-gray-700">Start Date <span className="text-red-500">*</span></Label>
                    <Input 
                      type="date" 
                      min={tomorrowDate}
                      value={formData.startDate} 
                      onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                      className="border-gray-200 focus:border-emerald-500 focus:ring-emerald-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-semibold text-gray-700">End Date <span className="text-red-500">*</span></Label>
                    <Input 
                      type="date" 
                      min={formData.startDate || tomorrowDate}
                      max={getMaxEndDate()}
                      value={formData.endDate} 
                      onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                      className="border-gray-200 focus:border-emerald-500 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                {/* Total Days Badge */}
                {formData.startDate && formData.endDate && (
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-600">Duration:</span>
                    <span className={`px-4 py-1.5 rounded-full text-sm font-bold ${
                      calculateTotalDays() > 0 
                        ? 'bg-indigo-100 text-indigo-700' 
                        : 'bg-red-100 text-red-700'
                    }`}>
                      {calculateTotalDays()} {calculateTotalDays() === 1 ? 'day' : 'days'}
                    </span>
                  </div>
                )}

                {/* Reason */}
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-gray-700">Reason for Leave <span className="text-red-500">*</span></Label>
                  <Textarea 
                    value={formData.reason} 
                    onChange={(e) => setFormData({...formData, reason: e.target.value})} 
                    placeholder="Provide a detailed reason for your leave request..." 
                    className="min-h-[80px] border-gray-200 focus:border-emerald-500 focus:ring-emerald-500 resize-none"
                    maxLength={100}
                  />
                  <p className="text-xs text-gray-500">{formData.reason?.length || 0}/100 characters</p>
                </div>

                {/* Info Box */}
                <div className="bg-gradient-to-r from-emerald-50 to-green-50 p-4 rounded-xl border border-emerald-100 flex items-start gap-3">
                  <Info className="h-5 w-5 text-emerald-600 mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-emerald-800">
                    Start date must be <span className="font-semibold">tomorrow or later</span>. 
                    Maximum leave duration is <span className="font-semibold">14 days (2 weeks)</span>.
                    Approved leaves will appear in <span className="font-semibold text-emerald-600">light green</span> on your calendar.
                  </p>
                </div>

                {/* Submit Buttons */}
                <div className="flex gap-3 pt-2">
                  <Button 
                    type="submit" 
                    disabled={isSubmitting} 
                    className="flex-1 bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white shadow-lg shadow-emerald-200 h-12 text-base"
                  >
                    {isSubmitting ? (
                      <span className="flex items-center gap-2">
                        <Clock3 className="h-4 w-4 animate-spin" /> Submitting...
                      </span>
                    ) : (
                      <span className="flex items-center gap-2">
                        <Send className="h-4 w-4" /> Submit Request
                      </span>
                    )}
                  </Button>
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => navigate('/intern/daily-diary-entry')}
                    className="h-12 px-6 border-gray-300 text-gray-700 hover:bg-gray-50"
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Requests History Section */}
          <Card className="lg:col-span-2 shadow-lg border-0 overflow-hidden flex flex-col max-h-[750px]">
            <CardHeader className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-100 py-6">
              <CardTitle className="flex items-center gap-2 text-xl text-gray-800">
                <Clock3 className="h-5 w-5 text-indigo-600" />
                My Leave Requests
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0 flex-1 overflow-hidden">
              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <Clock3 className="h-8 w-8 text-indigo-600 animate-spin" />
                </div>
              ) : myRequests.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                    <Calendar className="h-8 w-8 text-gray-400" />
                  </div>
                  <p className="text-gray-500 font-medium">No leave requests yet</p>
                  <p className="text-sm text-gray-400 mt-1">Your leave history will appear here</p>
                </div>
              ) : (
                <div className="space-y-3 h-full overflow-y-auto p-4">
                  {myRequests.map((request) => {
                    const status = getStatusConfig(request.status);
                    const leaveType = leaveTypes.find(lt => lt.value === request.leaveType) || leaveTypes[5];
                    const StatusIcon = status.icon;
                    const TypeIcon = leaveType.icon;
                    
                    return (
                      <div 
                        key={request._id} 
                        className={`rounded-xl p-4 border transition-all duration-200 hover:shadow-md ${status.bg} ${status.border}`}
                      >
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <div className={`p-1.5 rounded-lg ${leaveType.color}`}>
                              <TypeIcon className="h-4 w-4 text-white" />
                            </div>
                            <span className="font-semibold text-gray-800 capitalize">
                              {request.leaveType.replace('_', ' ')}
                            </span>
                          </div>
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${status.bg} ${status.text}`}>
                            <StatusIcon className="h-3 w-3 mr-1" /> {status.label}
                          </span>
                        </div>
                        
                        <div className="text-sm text-gray-600 mb-2 flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          {formatDate(request.startDate)} - {formatDate(request.endDate)}
                          <span className="text-gray-400">•</span>
                          <span className="font-medium text-indigo-600">{request.totalDays} days</span>
                        </div>
                        
                        <p className="text-sm text-gray-700 mb-2 line-clamp-2">{request.reason}</p>
                        
                        {request.supervisorFeedback && (
                          <div className="mt-3 p-2.5 bg-white/70 rounded-lg border border-white/50">
                            <p className="text-xs text-gray-500 font-medium mb-1">Supervisor Feedback:</p>
                            <p className="text-sm text-gray-700">{request.supervisorFeedback}</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
