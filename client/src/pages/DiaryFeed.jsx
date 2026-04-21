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
      <section className="mb-12">
        <div className="bg-gradient-to-r from-teal-50 to-cyan-50 rounded-xl p-8 border border-teal-100">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="p-4 bg-teal-600 rounded-xl shadow-lg">
                  <FileText className="h-8 w-8 text-white" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-1">Diary Verification</h1>
                  <p className="text-gray-600 font-medium">
                    Review and manage intern daily submissions
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-r from-teal-600 to-cyan-600 px-8 py-6 rounded-xl text-white shadow-xl">
              <div className="text-xs font-semibold uppercase tracking-wider opacity-80 mb-2">Queue Status</div>
              <div className="text-3xl font-bold flex items-center gap-3">
                {submissions.length < 10 ? `0${submissions.length}` : submissions.length}
                <span className="text-teal-200">PENDING</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {submissions.length === 0 ? (
        <div className="bg-gradient-to-br from-gray-50 to-teal-50 rounded-xl p-16 text-center border border-gray-200">
          <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
            <FileText className="h-12 w-12 text-teal-300" />
          </div>
          <div className="bg-white rounded-xl p-6 shadow-md max-w-md mx-auto">
            <h2 className="text-2xl font-bold text-gray-700 mb-2">No Pending Submissions</h2>
            <p className="text-gray-500">All diary submissions have been processed. Check back later for new submissions.</p>
          </div>
        </div>
      ) : (
        <div className="grid gap-10">
          {submissions.map((sub) => (
            <Card key={sub._id} className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-200 overflow-hidden">
              <CardContent className="p-10">
                <div className="flex flex-col lg:flex-row gap-10">
                  {/* Intern Info */}
                  <div className="lg:w-1/3 space-y-6">
                    <div className="bg-gradient-to-r from-teal-50 to-cyan-50 px-6 py-4 rounded-xl border border-teal-100">
                      <div className="flex items-center gap-4">
                        <div className="w-20 h-20 bg-gradient-to-br from-teal-100 to-cyan-100 rounded-xl flex-shrink-0 flex items-center justify-center relative shadow-lg">
                          <User className="h-10 w-10 text-teal-600" />
                          <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-emerald-500 rounded-lg border-4 border-white flex items-center justify-center">
                            <div className="w-1.5 h-1.5 bg-white rounded-full animate-ping" />
                          </div>
                        </div>
                        <div>
                          <h3 className="text-2xl font-bold text-gray-900">{sub.internId?.name}</h3>
                          <div className="bg-gray-900 text-white px-3 py-1 rounded-full text-xs font-semibold inline-block">
                            {sub.internId?.university || 'Assigned Company'}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="bg-gradient-to-br from-gray-50 to-teal-50 p-6 rounded-xl space-y-6 border border-gray-200">
                      <div>
                        <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-2">
                          <div className="w-2 h-2 bg-teal-500 rounded-full"></div>
                          Reference ID
                        </div>
                        <p className="text-lg font-bold text-gray-900">
                          {sub.internId?.name?.split(' ')[0] || 'INTERN'}-{new Date(sub.submittedDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </p>
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-2">
                          <MessageSquare className="h-4 w-4 text-teal-500" />
                          Intern Message
                        </div>
                        <div className="bg-white p-4 rounded-lg border border-gray-200">
                          <p className="text-gray-700 leading-relaxed italic">
                            "{sub.description}"
                          </p>
                        </div>
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-teal-500" />
                          Submission Date
                        </div>
                        <div className="flex items-center gap-3 text-xs font-bold text-gray-600">
                          <Calendar className="h-4 w-4" /> {new Date(sub.submittedDate).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
                        </div>
                        <div className="flex items-center gap-3 text-xs font-bold text-gray-600">
                          <Clock className="h-4 w-4" /> Logged {sub.hoursWorked || 8} Hours
                        </div>
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-2">
                          <div className="w-2 h-2 bg-teal-500 rounded-full"></div>
                          Category
                        </div>
                        <div className="bg-gray-900 text-white px-3 py-1 rounded-full text-xs font-semibold">
                          {sub.category}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Submission Content */}
                  <div className="flex-1 space-y-6">
                    <div className="bg-slate-50 p-8 rounded-[2rem] border border-slate-100 italic font-medium text-slate-700 leading-relaxed">
                      {sub.description}
                    </div>

                    {sub.files?.length > 0 && (
                      <div>
                        <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-2">
                          <div className="w-2 h-2 bg-teal-500 rounded-full"></div>
                          Evidence Assets
                        </div>
                        <div className="bg-white p-4 rounded-lg border border-gray-200">
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                            {sub.files.map((f, i) => (
                              <a key={i} href={f.data} target="_blank" rel="noreferrer" className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-200 hover:bg-teal-50 hover:border-teal-300 transition-all">
                                <FileText className="h-6 w-6 text-teal-500" />
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-medium text-gray-900 truncate">{f.name}</p>
                                  <p className="text-xs text-gray-500">{f.size}</p>
                                </div>
                              </a>
                            ))}
                          </div>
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

                    <div className="flex gap-4 pt-6">
                      <Button 
                        disabled={processingId === sub._id}
                        onClick={() => handleAction(sub._id, 'approved')}
                        className="flex-1 h-14 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-bold rounded-xl shadow-lg transition-all duration-200 active:scale-95"
                      >
                        {processingId === sub._id ? <Loader2 className="h-5 w-5 animate-spin" /> : <Check className="h-5 w-5 mr-2" />}
                        Approve
                      </Button>
                      <Button 
                        disabled={processingId === sub._id}
                        onClick={() => handleAction(sub._id, 'rejected')}
                        className="flex-1 h-14 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white font-bold rounded-xl shadow-lg transition-all duration-200 active:scale-95"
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
