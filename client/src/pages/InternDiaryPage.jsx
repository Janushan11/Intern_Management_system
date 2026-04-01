import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Calendar, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  XCircle, 
  FileText, 
  Upload, 
  ChevronLeft, 
  ChevronRight,
  PlusCircle,
  History,
  Info
} from 'lucide-react';
import { 
  submitDiaryEntry, 
  getTodayStatus, 
  getMySubmissions, 
  getMyLeaveRequests 
} from '../services/api';
import { notifyError, notifySuccess, notifyInfo } from '../utils/toast';
import { useAuth } from '../context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';

export default function InternDiaryPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [currentCalendarDate, setCurrentCalendarDate] = useState(new Date());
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

  const fileToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });
  };

  const handleFileSelect = async (files) => {
    const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'application/pdf'];
    const maxFileSize = 500 * 1024; // 500KB
    
    const newFiles = [];
    for (const file of files) {
      if (!allowedTypes.includes(file.type)) {
        notifyError(`File type not allowed: ${file.name}`);
        continue;
      }
      if (file.size > maxFileSize) {
        notifyError(`File too large: ${file.name}. Max 500KB.`);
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
        notifyError(`Failed to process ${file.name}`);
      }
    }
    setFormData(prev => ({ ...prev, files: [...prev.files, ...newFiles] }));
    if (newFiles.length > 0) notifySuccess(`${newFiles.length} file(s) added`);
  };

  const stats = useMemo(() => {
    const submissions = Object.values(submissionHistory).filter(s => s.status === 'approved').length;
    const pending = Object.values(submissionHistory).filter(s => s.status === 'pending').length;
    return { submissions, pending };
  }, [submissionHistory]);

  const calendarDays = useMemo(() => {
    const year = currentCalendarDate.getFullYear();
    const month = currentCalendarDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days = [];
    
    for (let i = 0; i < firstDay; i++) days.push({ day: '', status: 'empty' });
    
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const submission = submissionHistory[dateStr];
      const dayOfWeek = new Date(year, month, day).getDay();
      
      if (dayOfWeek === 0 || dayOfWeek === 6) {
        days.push({ day, status: 'weekend', dateStr });
      } else if (submission) {
        days.push({ day, status: submission.status, dateStr });
      } else {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const current = new Date(year, month, day);
        days.push({ day, status: current < today ? 'missed' : 'none', dateStr });
      }
    }
    while (days.length < 42) days.push({ day: '', status: 'empty' });
    return days;
  }, [currentCalendarDate, submissionHistory]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved': return 'bg-emerald-500 text-white shadow-emerald-200';
      case 'pending': return 'bg-amber-400 text-amber-900 shadow-amber-200';
      case 'rejected': return 'bg-rose-500 text-white shadow-rose-200';
      case 'missed': return 'bg-slate-100 text-slate-400 line-through opacity-60';
      case 'weekend': return 'bg-slate-50 text-slate-300 cursor-not-allowed';
      case 'none': return 'bg-white border-2 border-slate-100 text-slate-400 hover:border-teal-500 hover:text-teal-600 transition-all';
      default: return '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const submitDate = selectedDate || new Date().toISOString().split('T')[0];
    
    if (submissionHistory[submitDate]) {
      notifyError('Submission already exists for this date.');
      return;
    }

    if (formData.category === 'other' && !formData.otherDescription) {
      notifyError('Please specify the "Other" category.');
      return;
    }

    if (!formData.category || (!formData.description && formData.category !== 'other')) {
      notifyError('Required fields missing.');
      return;
    }

    setIsSubmitting(true);
    try {
      await submitDiaryEntry({
        ...formData,
        submittedDate: submitDate,
        hoursWorked: 8
      });
      notifySuccess('Diary entry transmitted successfully.');
      fetchTodayStatus();
      fetchSubmissionHistory();
      setFormData({ category: '', description: '', files: [], otherDescription: '' });
      setSelectedDate(null);
    } catch (error) {
      notifyError(error.response?.data?.message || 'Transmission failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) return <div className="flex h-96 items-center justify-center"><div className="h-12 w-12 animate-spin rounded-full border-4 border-teal-500 border-t-transparent shadow-lg"></div></div>;

  return (
    <div className="mx-auto max-w-7xl animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header Section */}
      <section className="mb-12 rounded-[2.5rem] border border-slate-200 bg-white/60 p-10 shadow-xl backdrop-blur-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="space-y-4">
            <span className="inline-flex rounded-xl bg-teal-50 px-4 py-2 text-[10px] font-black uppercase tracking-[0.3em] text-teal-600 border border-teal-100/50">
              Work Protocol
            </span>
            <h1 className="text-5xl font-black tracking-tight text-slate-900 uppercase italic">Daily Diary <span className="text-teal-500">Workspace</span></h1>
            <p className="max-w-xl text-lg font-medium leading-relaxed text-slate-500">
              Authenticated logging system for project tracking and supervisor verification.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-3xl bg-slate-900 p-6 text-white shadow-2xl hover:scale-105 transition-transform">
              <p className="text-[10px] font-black uppercase tracking-widest text-teal-400 mb-2">Verified Logs</p>
              <div className="text-3xl font-black">{stats.submissions < 10 ? `0${stats.submissions}` : stats.submissions}</div>
            </div>
            <div className="rounded-3xl bg-white border border-slate-100 p-6 shadow-xl hover:scale-105 transition-transform">
              <p className="text-[10px] font-black uppercase tracking-widest text-amber-500 mb-2">Pending</p>
              <div className="text-3xl font-black text-slate-900">{stats.pending < 10 ? `0${stats.pending}` : stats.pending}</div>
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Calendar Section */}
        <div className="lg:col-span-12 xl:col-span-5 space-y-8">
          <Card className="rounded-[3rem] border-slate-100 shadow-2xl overflow-hidden bg-white/80 backdrop-blur-sm">
            <CardHeader className="bg-slate-50/50 border-b border-slate-100 p-8">
              <div className="flex items-center justify-between">
                <CardTitle className="text-xl font-black uppercase tracking-tight text-slate-900">Progress Map</CardTitle>
                <div className="flex items-center gap-3 bg-white rounded-2xl p-2 border border-slate-200 shadow-sm">
                  <Button variant="ghost" size="icon" onClick={() => setCurrentCalendarDate(new Date(currentCalendarDate.getFullYear(), currentCalendarDate.getMonth() - 1))} className="h-10 w-10 hover:bg-teal-50 hover:text-teal-600 rounded-xl transition-all">
                    <ChevronLeft className="h-5 w-5" />
                  </Button>
                  <span className="text-sm font-black uppercase tracking-widest text-slate-700 min-w-[120px] text-center">
                    {currentCalendarDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                  </span>
                  <Button variant="ghost" size="icon" onClick={() => setCurrentCalendarDate(new Date(currentCalendarDate.getFullYear(), currentCalendarDate.getMonth() + 1))} className="h-10 w-10 hover:bg-teal-50 hover:text-teal-600 rounded-xl transition-all">
                    <ChevronRight className="h-5 w-5" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-8">
              <div className="grid grid-cols-7 gap-3 mb-6">
                {['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'].map(d => (
                  <div key={d} className="text-center text-[10px] font-black text-slate-400 tracking-widest">{d}</div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-3">
                {calendarDays.map((item, idx) => (
                  <button
                    key={idx}
                    disabled={item.status === 'weekend' || item.status === 'empty'}
                    onClick={() => {
                      if (item.status === 'empty' || item.status === 'weekend') return;
                      const sub = submissionHistory[item.dateStr]?.submission;
                      if (sub) setSelectedSubmission({...sub, dateStr: item.dateStr});
                      else {
                        const today = new Date();
                        today.setHours(0, 0, 0, 0);
                        if (new Date(item.dateStr).getTime() === today.getTime()) setSelectedDate(item.dateStr);
                      }
                    }}
                    className={`h-12 w-full rounded-2xl text-[13px] font-black flex items-center justify-center transition-all ${getStatusColor(item.status)} ${item.status !== 'empty' && item.status !== 'weekend' ? 'hover:scale-110 hover:z-10 shadow-sm cursor-pointer active:scale-95' : ''}`}
                  >
                    {item.day}
                  </button>
                ))}
              </div>

              {/* Legend */}
              <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-4 pt-8 border-t border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-emerald-500"></div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Accepted</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-amber-400"></div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Pending</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-rose-500"></div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Revision</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-slate-200"></div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Missed</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Leave CTA */}
          <section className="rounded-[2.5rem] bg-gradient-to-br from-indigo-600 to-blue-700 p-8 shadow-2xl shadow-indigo-200 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-700"></div>
            <div className="relative z-10 space-y-4">
              <h3 className="text-2xl font-black text-white uppercase tracking-tight drop-shadow-sm">Need time off?</h3>
              <p className="text-white/90 text-sm font-medium leading-relaxed max-w-[280px]">
                Broadcast official leave requests to your dedicated supervisor for formal approval.
              </p>
              <Button 
                onClick={() => navigate('/intern/apply-leave')} 
                variant="outline"
                className="rounded-2xl border-none bg-white text-indigo-700 hover:bg-indigo-50 font-black uppercase tracking-[0.1em] text-xs px-8 h-12 shadow-lg"
              >
                Initiate Request
              </Button>
            </div>
          </section>
        </div>

        {/* Input Form Section */}
        <div className="lg:col-span-12 xl:col-span-7 space-y-8">
          <Card className="rounded-[3rem] border-slate-100 shadow-2xl bg-white relative overflow-hidden">
            <div className="absolute top-0 left-0 w-2 h-full bg-teal-500"></div>
            <CardHeader className="p-10 pb-0">
              <div className="flex items-center gap-4">
                <div className="rounded-2xl bg-teal-50 p-3">
                  <PlusCircle className="h-6 w-6 text-teal-600" />
                </div>
                <div>
                  <CardTitle className="text-2xl font-black text-slate-900 uppercase italic">
                    {selectedDate ? `Entry for ${new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}` : "New Daily Entry"}
                  </CardTitle>
                  <p className="text-sm font-bold text-slate-400 mt-1 uppercase tracking-widest">Transmit your operational data</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-10">
              {todaySubmission && !selectedDate ? (
                <div className="text-center py-16 space-y-6 bg-slate-50 rounded-[2.5rem] border-2 border-dashed border-slate-200">
                  <div className={`mx-auto h-24 w-24 rounded-[2rem] flex items-center justify-center shadow-2xl relative ${
                    todaySubmission.status === 'approved' ? 'bg-emerald-500 shadow-emerald-200' : 
                    todaySubmission.status === 'rejected' ? 'bg-rose-500 shadow-rose-200' : 'bg-amber-400 shadow-amber-200'
                  }`}>
                    {todaySubmission.status === 'approved' ? <CheckCircle className="h-12 w-12 text-white" /> : 
                     todaySubmission.status === 'rejected' ? <XCircle className="h-12 w-12 text-white" /> : <Clock className="h-12 w-12 text-amber-900" />}
                    <div className="absolute -bottom-2 -right-2 bg-white rounded-full p-2 shadow-lg">
                       <Info className="h-4 w-4 text-slate-400" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Transmission Complete</h3>
                    <p className="text-slate-500 font-bold uppercase tracking-widest text-[11px]">Status: {todaySubmission.status}</p>
                  </div>
                  <p className="max-w-xs mx-auto text-sm font-medium text-slate-400">Your log is currently pending supervisor verification. Check the progress map for updates.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-4 md:col-span-2">
                    <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-1">Specialty Category</Label>
                    <select 
                      value={formData.category} 
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full rounded-2xl bg-slate-50 border-none h-14 font-black text-slate-700 px-6 focus:ring-4 focus:ring-teal-500/10 appearance-none cursor-pointer outline-none"
                    >
                      <option value="" disabled>Select Domain</option>
                      <option value="development">DEVELOPMENT</option>
                      <option value="testing">QA & TESTING</option>
                      <option value="documentation">DOCS & SPECS</option>
                      <option value="research">TECHNICAL R&D</option>
                      <option value="meeting">STAFF SYNC</option>
                      <option value="design">UX/UI DESIGN</option>
                      <option value="other">OTHER</option>
                    </select>
                  </div>

                  {formData.category === 'other' && (
                    <div className="space-y-4 md:col-span-2 animate-in slide-in-from-top-2 duration-300">
                      <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-teal-600 px-1">Custom Category ID</Label>
                      <Textarea value={formData.otherDescription} onChange={(e) => setFormData({...formData, otherDescription: e.target.value})} placeholder="Describe your focus area..." className="rounded-2xl bg-teal-50 border-none p-5 font-bold text-teal-900 focus:ring-0 min-h-[80px]" maxLength={30} />
                      <div className="text-[9px] font-black text-teal-600/50 text-right uppercase tracking-[0.2em]">{formData.otherDescription?.length || 0}/30 CC</div>
                    </div>
                  )}

                  <div className="space-y-4 md:col-span-2">
                    <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-1">Technical Log Description</Label>
                    <Textarea value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} placeholder="Document your daily technical execution..." className="rounded-[2rem] bg-slate-50 border-none p-8 font-bold text-slate-700 focus:ring-4 focus:ring-teal-500/10 min-h-[180px] leading-relaxed" maxLength={1000} />
                    <div className="text-[9px] font-black text-slate-400 text-right uppercase tracking-[0.2em]">{formData.description?.length || 0}/1000 CHR</div>
                  </div>

                  <div className="space-y-4 md:col-span-2 pt-4">
                     <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 px-1">Attachments (Max 500KB PNG/JPG/PDF)</Label>
                     <div onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); handleFileSelect(Array.from(e.dataTransfer.files)); }} onClick={() => document.getElementById('file-up').click()} className="group border-2 border-dashed border-slate-200 rounded-[2rem] p-10 text-center bg-slate-50/50 hover:bg-teal-50 hover:border-teal-500/50 transition-all cursor-pointer">
                        <input type="file" id="file-up" multiple hidden onChange={(e) => handleFileSelect(Array.from(e.target.files))} />
                        <Upload className="h-10 w-10 text-slate-300 group-hover:text-teal-500 mx-auto mb-4 transition-colors" />
                        <p className="text-sm font-black text-slate-900 uppercase italic">Drop verification assets</p>
                        <p className="text-xs font-bold text-slate-400 mt-2 uppercase tracking-widest">or click to browse local storage</p>
                     </div>
                     {formData.files.length > 0 && (
                        <div className="flex flex-wrap gap-3 mt-4">
                           {formData.files.map((f, i) => (
                              <div key={i} className="flex items-center gap-3 bg-teal-50 px-4 py-2 rounded-xl text-[10px] font-black text-teal-700 border border-teal-100">
                                 <span>{f.name}</span>
                                 <XCircle className="h-3 w-3 cursor-pointer hover:text-rose-500" onClick={() => setFormData({...formData, files: formData.files.filter((_, idx) => idx !== i)})} />
                              </div>
                           ))}
                        </div>
                     )}
                  </div>

                  <div className="md:col-span-2 pt-6">
                    <Button type="submit" disabled={isSubmitting} className="w-full h-16 bg-slate-900 hover:bg-teal-600 text-white rounded-[1.5rem] font-black uppercase tracking-[0.2em] shadow-2xl transition-all active:scale-95 group">
                      {isSubmitting ? <div className="h-6 w-6 animate-spin rounded-full border-2 border-white border-t-transparent" /> : (
                        <div className="flex items-center gap-3">
                           <History className="h-5 w-5 group-hover:rotate-12 transition-transform" />
                           Commit Daily Log
                        </div>
                      )}
                    </Button>
                    {selectedDate && <Button variant="ghost" onClick={() => setSelectedDate(null)} className="w-full mt-4 text-[10px] font-black uppercase text-slate-400 hover:text-rose-500 tracking-widest">Discard selection</Button>}
                  </div>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Submission Modal */}
      {selectedSubmission && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md flex items-center justify-center z-50 p-6 animate-in fade-in duration-300">
          <Card className="max-w-2xl w-full rounded-[3rem] shadow-3xl border-none overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="bg-slate-900 p-8 flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-black text-white italic">{new Date(selectedSubmission.dateStr).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</h3>
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-teal-400 mt-1">Archived Log Data</p>
              </div>
              <Button variant="ghost" onClick={() => setSelectedSubmission(null)} className="h-12 w-12 rounded-2xl bg-white/10 hover:bg-white/20 text-white border-none transition-all">
                <XCircle className="h-6 w-6" />
              </Button>
            </div>
            <CardContent className="p-10 space-y-8">
              <div className="flex flex-wrap gap-3">
                 <span className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest ${
                   selectedSubmission.status === 'approved' ? 'bg-emerald-100 text-emerald-700' : 
                   selectedSubmission.status === 'rejected' ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-700'
                 }`}>
                   {selectedSubmission.status}
                 </span>
                 <span className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-[10px] font-black uppercase tracking-widest border border-slate-200">
                   {selectedSubmission.category}
                 </span>
              </div>

              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Technical Brief</Label>
                <div className="p-6 bg-slate-50 rounded-3xl text-sm font-medium text-slate-700 leading-relaxed border border-slate-100">
                  {selectedSubmission.description}
                </div>
              </div>

              {selectedSubmission.files?.length > 0 && (
                <div className="space-y-4">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Verification Assets</Label>
                  <div className="flex flex-wrap gap-4">
                    {selectedSubmission.files.map((f, i) => (
                      <div key={i} className="group relative rounded-2xl overflow-hidden cursor-pointer shadow-lg hover:scale-105 transition-all">
                        {f.type?.startsWith('image/') ? (
                           <img src={f.data} alt="asset" className="h-24 w-24 object-cover" onClick={() => setExpandedImage(f.data)} />
                        ) : <div className="h-24 w-24 bg-slate-100 flex items-center justify-center"><FileText className="h-8 w-8 text-slate-300" /></div>}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedSubmission.supervisorFeedback && (
                <div className="p-6 bg-amber-50 rounded-3xl border border-amber-100">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-amber-600 mb-2 block">Supervisor Feedback</Label>
                  <p className="text-sm font-bold text-amber-900 italic leading-relaxed">"{selectedSubmission.supervisorFeedback}"</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Image Zoom */}
      {expandedImage && (
        <div className="fixed inset-0 bg-slate-900/95 flex items-center justify-center z-[100] p-10 cursor-zoom-out animate-in fade-in duration-500" onClick={() => setExpandedImage(null)}>
           <img src={expandedImage} className="max-w-full max-h-full rounded-2xl shadow-3xl border-4 border-white/10" alt="zoom" />
        </div>
      )}
    </div>
  );
}
