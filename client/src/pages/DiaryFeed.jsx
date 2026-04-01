import React, { useState, useEffect } from 'react';
import { 
  getPendingDiarySubmissions as getPendingSubmissions, 
  respondToDiaryEntry 
} from '../services/api';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle 
} from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Label } from '../components/ui/label';
import { 
  Check, 
  X, 
  User, 
  Calendar, 
  Clock, 
  FileText, 
  MessageSquare, 
  Loader2,
  Inbox
} from 'lucide-react';
import { notifyError, notifySuccess } from '../utils/toast';
import { Textarea } from '../components/ui/textarea';

export default function DiaryFeed() {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [feedback, setFeedback] = useState({});

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const fetchSubmissions = async () => {
    try {
      const { data } = await getPendingSubmissions();
      setSubmissions(data);
    } catch (error) {
      notifyError('Failed to load pending submissions.');
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (id, status) => {
    setProcessingId(id);
    try {
      await respondToDiaryEntry(id, { 
        status, 
        feedback: feedback[id] || '' 
      });
      notifySuccess(`Submission ${status} successfully.`);
      setSubmissions(submissions.filter(s => s._id !== id));
    } catch (error) {
      notifyError('Failed to process submission.');
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) return <div className="flex h-96 items-center justify-center"><div className="h-12 w-12 animate-spin rounded-full border-4 border-teal-500 border-t-transparent shadow-lg"></div></div>;

  return (
    <div className="mx-auto max-w-6xl animate-in fade-in slide-in-from-bottom-4 duration-700">
      <section className="mb-12 rounded-[2.5rem] border border-slate-200 bg-white p-10 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-4">
            <span className="inline-flex rounded-xl bg-amber-50 px-4 py-2 text-[10px] font-black uppercase tracking-[0.3em] text-amber-600 border border-amber-100">
              Review Queue
            </span>
            <h1 className="text-4xl font-black tracking-tight text-slate-900 uppercase">Diary <span className="text-amber-500">Verification</span></h1>
            <p className="max-w-xl text-lg font-medium text-slate-500">
              Audit daily work logs for assigned interns and provide technical feedback.
            </p>
          </div>
          <div className="bg-slate-900 px-8 py-5 rounded-[2rem] text-white shadow-2xl">
             <div className="text-[10px] font-black uppercase tracking-widest opacity-40 mb-1">Queue Depth</div>
             <div className="text-3xl font-black leading-none">{submissions.length < 10 ? `0${submissions.length}` : submissions.length} <span className="text-teal-400">LOGS</span></div>
          </div>
        </div>
      </section>

      {submissions.length === 0 ? (
        <div className="py-20 text-center space-y-6 bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-200">
          <div className="h-24 w-24 bg-white rounded-full flex items-center justify-center mx-auto shadow-sm">
             <Inbox className="h-10 w-10 text-slate-300" />
          </div>
          <h2 className="text-2xl font-black text-slate-400 uppercase tracking-tight">Queue is Clear</h2>
          <p className="text-slate-400 font-medium">No pending diary submissions require review at this time.</p>
        </div>
      ) : (
        <div className="grid gap-10">
          {submissions.map((sub) => (
            <Card key={sub._id} className="rounded-[3rem] border-slate-100 shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden bg-white/80 border-l-[6px] border-l-teal-500">
              <CardContent className="p-10">
                <div className="flex flex-col lg:flex-row gap-10">
                  {/* Intern Info */}
                  <div className="lg:w-1/3 space-y-6">
                    <div className="flex items-center gap-4">
                      <div className="h-16 w-16 rounded-[1.25rem] bg-slate-100 flex items-center justify-center shadow-inner">
                        <User className="h-8 w-8 text-slate-400" />
                      </div>
                      <div>
                        <h3 className="text-xl font-black text-slate-900 tracking-tight">{sub.internId?.name}</h3>
                        <p className="text-[10px] font-black text-teal-600 uppercase tracking-widest uppercase">{sub.internId?.university || 'Assigned Intern'}</p>
                      </div>
                    </div>
                    <div className="space-y-3 pt-4 border-t border-slate-100">
                      <div className="flex items-center gap-3 text-xs font-bold text-slate-500 italic">
                        <Calendar className="h-4 w-4" /> {new Date(sub.submittedDate).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
                      </div>
                      <div className="flex items-center gap-3 text-xs font-bold text-slate-500 italic">
                         <Clock className="h-4 w-4" /> Logged {sub.hoursWorked || 8} Hours
                      </div>
                      <Badge variant="outline" className="mt-2 bg-slate-50 border-slate-100 text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full text-slate-600">
                        {sub.category}
                      </Badge>
                    </div>
                  </div>

                  {/* Submission Content */}
                  <div className="flex-1 space-y-6">
                    <div className="bg-slate-50 p-8 rounded-[2rem] border border-slate-100 italic font-medium text-slate-700 leading-relaxed">
                      {sub.description}
                    </div>

                    {sub.files?.length > 0 && (
                      <div className="space-y-4">
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Evidence Assets</p>
                        <div className="flex flex-wrap gap-4">
                          {sub.files.map((f, i) => (
                            <a key={i} href={f.data} target="_blank" rel="noreferrer" className="flex items-center gap-2 px-4 py-2 bg-white rounded-xl border border-slate-200 text-[10px] font-black text-slate-600 hover:bg-slate-900 hover:text-white transition-all shadow-sm">
                               <FileText className="h-4 w-4" /> {f.name}
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="space-y-4 pt-6 border-t border-slate-100">
                       <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Supervisor Commentary (Optional)</Label>
                       <Textarea 
                         placeholder="Provide technical guidance or improvement suggestions..." 
                         className="rounded-2xl bg-slate-50 border-none p-5 font-bold text-slate-700 focus:ring-4 focus:ring-teal-500/10 min-h-[100px]"
                         value={feedback[sub._id] || ''}
                         onChange={(e) => setFeedback({...feedback, [sub._id]: e.target.value})}
                       />
                    </div>

                    <div className="flex gap-4 pt-4">
                      <Button 
                        disabled={processingId === sub._id}
                        onClick={() => handleAction(sub._id, 'approved')}
                        className="flex-1 h-14 bg-teal-500 hover:bg-teal-600 text-white rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-teal-200/50"
                      >
                        {processingId === sub._id ? <Loader2 className="h-5 w-5 animate-spin" /> : <Check className="h-5 w-5 mr-2" />}
                        Approve
                      </Button>
                      <Button 
                        disabled={processingId === sub._id}
                        variant="outline"
                        onClick={() => handleAction(sub._id, 'rejected')}
                        className="flex-1 h-14 border-2 border-slate-200 hover:bg-rose-50 hover:border-rose-200 hover:text-rose-600 text-slate-400 rounded-2xl font-black uppercase tracking-widest transition-all"
                      >
                        <X className="h-5 w-5 mr-2" />
                        Reject
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
