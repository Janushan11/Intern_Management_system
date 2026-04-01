import React, { useState, useEffect } from 'react';
import { 
  getPendingLeaveRequests, 
  respondToLeaveRequest 
} from '../services/api';
import { 
  Card, 
  CardContent
} from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Label } from '../components/ui/label';
import { 
  Check, 
  X, 
  User, 
  Calendar, 
  Loader2,
  Inbox,
  Briefcase
} from 'lucide-react';
import { notifyError, notifySuccess } from '../utils/toast';
import { Textarea } from '../components/ui/textarea';

export default function LeaveRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [feedback, setFeedback] = useState({});

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const { data } = await getPendingLeaveRequests();
      setRequests(data);
    } catch (error) {
      notifyError('Failed to load pending leave requests.');
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (id, status) => {
    setProcessingId(id);
    try {
      await respondToLeaveRequest(id, { 
        status, 
        feedback: feedback[id] || '' 
      });
      notifySuccess(`Leave request ${status} successfully.`);
      setRequests(requests.filter(r => r._id !== id));
    } catch (error) {
      notifyError('Failed to process request.');
    } finally {
      setProcessingId(null);
    }
  };

  const calculateDays = (start, end) => {
    const diff = new Date(end) - new Date(start);
    return Math.ceil(diff / (1000 * 60 * 60 * 24)) + 1;
  };

  if (loading) return <div className="flex h-96 items-center justify-center"><div className="h-12 w-12 animate-spin rounded-full border-4 border-teal-500 border-t-transparent shadow-lg"></div></div>;

  return (
    <div className="mx-auto max-w-6xl animate-in fade-in slide-in-from-bottom-4 duration-700">
      <section className="mb-12 rounded-[2.5rem] border border-slate-200 bg-white p-10 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-4">
            <span className="inline-flex rounded-xl bg-purple-50 px-4 py-2 text-[10px] font-black uppercase tracking-[0.3em] text-purple-600 border border-purple-100">
              Administrative Queue
            </span>
            <h1 className="text-4xl font-black tracking-tight text-slate-900 uppercase">Leave <span className="text-purple-600">Authorization</span></h1>
            <p className="max-w-xl text-lg font-medium text-slate-500">
              Audit absence requests for assigned interns and manage departmental availability.
            </p>
          </div>
          <div className="bg-slate-900 px-8 py-5 rounded-[2rem] text-white shadow-2xl">
             <div className="text-[10px] font-black uppercase tracking-widest opacity-40 mb-1">Queue Depth</div>
             <div className="text-3xl font-black leading-none">{requests.length < 10 ? `0${requests.length}` : requests.length} <span className="text-purple-400">PENDING</span></div>
          </div>
        </div>
      </section>

      {requests.length === 0 ? (
        <div className="py-20 text-center space-y-6 bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-200">
          <div className="h-24 w-24 bg-white rounded-full flex items-center justify-center mx-auto shadow-sm">
             <Inbox className="h-10 w-10 text-slate-300" />
          </div>
          <h2 className="text-2xl font-black text-slate-400 uppercase tracking-tight">System Status: Nominal</h2>
          <p className="text-slate-400 font-medium">No absence requests require immediate authorization.</p>
        </div>
      ) : (
        <div className="grid gap-10 pb-12">
          {requests.map((req) => (
            <Card key={req._id} className="rounded-[3rem] border-slate-100 shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden bg-white/80 border-l-[6px] border-l-purple-600">
              <CardContent className="p-10">
                <div className="flex flex-col lg:flex-row gap-10">
                  {/* Intern Info */}
                  <div className="lg:w-1/3 space-y-6">
                    <div className="flex items-center gap-4">
                      <div className="h-16 w-16 rounded-[1.25rem] bg-slate-100 flex items-center justify-center shadow-inner">
                        <User className="h-8 w-8 text-slate-400" />
                      </div>
                      <div>
                        <h3 className="text-xl font-black text-slate-900 tracking-tight">{req.internId?.name}</h3>
                        <p className="text-[10px] font-black text-purple-600 uppercase tracking-widest uppercase">{req.internId?.university || 'Assigned Intern'}</p>
                      </div>
                    </div>
                    <div className="space-y-4 pt-6 border-t border-slate-100">
                      <div className="flex items-center gap-3">
                         <div className="h-10 w-10 bg-purple-50 rounded-xl flex items-center justify-center flex-shrink-0">
                           <Calendar className="h-5 w-5 text-purple-600" />
                         </div>
                         <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Duration</p>
                            <p className="text-sm font-black text-slate-900">{calculateDays(req.startDate, req.endDate)} Working Day(s)</p>
                         </div>
                      </div>
                      <div className="bg-slate-50 p-4 rounded-2xl space-y-1">
                         <div className="flex justify-between items-center text-[10px] font-black text-slate-400 uppercase tracking-widest">
                            <span>Commences</span>
                            <span className="text-slate-900">{new Date(req.startDate).toLocaleDateString()}</span>
                         </div>
                         <div className="flex justify-between items-center text-[10px] font-black text-slate-400 uppercase tracking-widest">
                            <span>Concludes</span>
                            <span className="text-slate-900">{new Date(req.endDate).toLocaleDateString()}</span>
                         </div>
                      </div>
                    </div>
                  </div>

                  {/* Submission Content */}
                  <div className="flex-1 space-y-6">
                    <div className="space-y-3">
                       <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                          <Briefcase className="h-3 w-3" /> Technical Justification
                       </Label>
                       <div className="bg-slate-50 p-8 rounded-[2rem] border border-slate-100 italic font-medium text-slate-700 leading-relaxed">
                         "{req.reason}"
                       </div>
                    </div>

                    <div className="space-y-4 pt-6 border-t border-slate-100">
                       <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Response Directive (Optional)</Label>
                       <Textarea 
                         placeholder="Document the authorization basis or provide alternative directives..." 
                         className="rounded-2xl bg-slate-50 border-none p-5 font-bold text-slate-700 focus:ring-4 focus:ring-purple-500/10 min-h-[100px]"
                         value={feedback[req._id] || ''}
                         onChange={(e) => setFeedback({...feedback, [req._id]: e.target.value})}
                       />
                    </div>

                    <div className="flex gap-4 pt-4">
                      <Button 
                        disabled={processingId === req._id}
                        onClick={() => handleAction(req._id, 'approved')}
                        className="flex-1 h-16 bg-purple-600 hover:bg-purple-700 text-white rounded-[1.5rem] font-black uppercase tracking-widest shadow-xl shadow-purple-200/50"
                      >
                        {processingId === req._id ? <Loader2 className="h-5 w-5 animate-spin" /> : <Check className="h-5 w-5 mr-2" />}
                        Approve Request
                      </Button>
                      <Button 
                        disabled={processingId === req._id}
                        variant="outline"
                        onClick={() => handleAction(req._id, 'rejected')}
                        className="flex-1 h-16 border-2 border-slate-100 hover:bg-rose-50 hover:border-rose-200 hover:text-rose-600 text-slate-400 rounded-[1.5rem] font-black uppercase tracking-widest transition-all"
                      >
                        <X className="h-5 w-5 mr-2" />
                        Decline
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
