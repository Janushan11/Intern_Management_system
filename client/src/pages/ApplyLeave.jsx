import React, { useState, useEffect } from 'react';
import {
  submitLeaveRequest,
  getMyLeaveRequests
} from '../services/api';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle
} from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Label } from '../components/ui/label';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import {
  Calendar,
  Clock,
  Send,
  History,
  CheckCircle,
  Loader2,
  XCircle,
  AlertTriangle
} from 'lucide-react';
import { notifyError, notifySuccess } from '../utils/toast';

export default function ApplyLeave() {
  const [formData, setFormData] = useState({
    startDate: '',
    endDate: '',
    reason: ''
  });
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const { data } = await getMyLeaveRequests();
      setHistory(data);
    } catch (error) {
      console.error('Failed to load leave history');
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.startDate || !formData.endDate || !formData.reason) {
      notifyError('All fields are required.');
      return;
    }

    setLoading(true);
    try {
      await submitLeaveRequest(formData);
      notifySuccess('Leave request filed successfully.');
      setFormData({ startDate: '', endDate: '', reason: '' });
      fetchHistory();
    } catch (error) {
      notifyError(error.response?.data?.message || 'Failed to file leave request.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'approved': return 'bg-emerald-100 text-emerald-700';
      case 'rejected': return 'bg-rose-100 text-rose-700';
      default: return 'bg-amber-100 text-amber-700';
    }
  };

  return (
    <div className="mx-auto max-w-7xl animate-in fade-in slide-in-from-bottom-4 duration-700 space-y-12 pb-12">
      <section className="rounded-[2.5rem] border border-slate-200 bg-white p-10 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div className="space-y-4">
            <span className="inline-flex rounded-xl bg-purple-50 px-4 py-2 text-[10px] font-black uppercase tracking-[0.3em] text-purple-600 border border-purple-100">
              Absence Protocol
            </span>
            <h1 className="text-4xl font-black tracking-tight text-slate-900 uppercase italic">Leave <span className="text-purple-600">Management</span></h1>
            <p className="max-w-xl text-lg font-medium text-slate-500 leading-relaxed">
              Formalize your absence through our structured verification channel.
            </p>
          </div>
          <div className="bg-slate-900 px-8 py-5 rounded-[2rem] text-white shadow-2xl">
             <div className="text-[10px] font-black uppercase tracking-widest opacity-40 mb-1">Total Requests</div>
             <div className="text-3xl font-black leading-none">{history.length < 10 ? `0${history.length}` : history.length} <span className="text-purple-400">FILLED</span></div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-12 xl:col-span-5">
           <Card className="rounded-[3rem] border-slate-100 shadow-2xl bg-white overflow-hidden sticky top-24">
             <CardHeader className="p-10 pb-0">
               <div className="flex items-center gap-4">
                 <div className="rounded-2xl bg-purple-50 p-3">
                   <Clock className="h-6 w-6 text-purple-600" />
                 </div>
                 <div>
                   <CardTitle className="text-xl font-black text-slate-900 uppercase">Apply for Leave</CardTitle>
                   <p className="text-[10px] font-black text-slate-400 mt-1 uppercase tracking-widest">Formal Request Transmission</p>
                 </div>
               </div>
             </CardHeader>
             <CardContent className="p-10">
               <form onSubmit={handleSubmit} className="space-y-6">
                 <div className="grid grid-cols-2 gap-4">
                   <div className="space-y-2">
                     <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-1">Start Date</Label>
                     <Input
                       type="date"
                       data-testid="leave-start-date"
                       value={formData.startDate}
                       onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                       className="rounded-2xl bg-slate-50 border-none h-14 font-black text-slate-700 px-4 focus:ring-4 focus:ring-purple-500/10"
                     />
                   </div>
                   <div className="space-y-2">
                     <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-1">End Date</Label>
                     <Input
                       type="date"
                       data-testid="leave-end-date"
                       value={formData.endDate}
                       onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                       className="rounded-2xl bg-slate-50 border-none h-14 font-black text-slate-700 px-4 focus:ring-4 focus:ring-purple-500/10"
                     />
                   </div>
                 </div>

                 <div className="space-y-2">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-1">Justification / Reason</Label>
                   <Textarea
                     placeholder="State the technical or personal grounds for this request..."
                     value={formData.reason}
                     onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                     className="rounded-[2rem] bg-slate-50 border-none p-6 font-bold text-slate-700 focus:ring-4 focus:ring-purple-500/10 min-h-[140px] leading-relaxed"
                   />
                 </div>

                 <div className="bg-amber-50 rounded-2xl p-4 border border-amber-100 flex gap-3">
                   <AlertTriangle className="h-5 w-5 text-amber-600 flex-shrink-0" />
                   <p className="text-[10px] font-bold text-amber-700 uppercase tracking-tight leading-relaxed">
                     Requested dates will be validated against your current working logs. Misreporting may lead to system warnings.
                   </p>
                 </div>

                 <Button type="submit" data-testid="leave-submit" disabled={loading} className="w-full h-16 bg-slate-900 hover:bg-purple-600 text-white rounded-[1.5rem] font-black uppercase tracking-[0.2em] shadow-2xl shadow-slate-200 transition-all active:scale-95 group mt-4">
                   {loading ? <Loader2 className="h-6 w-6 animate-spin" /> : (
                     <div className="flex items-center gap-3">
                        <Send className="h-5 w-5 group-hover:-rotate-12 transition-transform" />
                        Transmit Request
                     </div>
                   )}
                 </Button>
               </form>
             </CardContent>
           </Card>
        </div>

        <div className="lg:col-span-12 xl:col-span-7">
           <Card className="rounded-[3rem] border-slate-100 shadow-2xl bg-white/60 backdrop-blur-xl">
             <CardHeader className="p-10 border-b border-white">
               <div className="flex items-center gap-4">
                 <div className="rounded-2xl bg-slate-900 p-3 shadow-lg">
                   <History className="h-6 w-6 text-white" />
                 </div>
                 <div>
                   <CardTitle className="text-xl font-black text-slate-900 uppercase italic">Request History</CardTitle>
                   <p className="text-[10px] font-black text-slate-400 mt-1 uppercase tracking-widest">Chronological audit trail</p>
                 </div>
               </div>
             </CardHeader>
             <CardContent className="p-8">
               {loadingHistory ? <div className="py-20 flex justify-center"><Loader2 className="h-10 w-10 animate-spin text-slate-300" /></div> : history.length === 0 ? (
                 <div className="py-20 text-center space-y-4">
                   <div className="h-16 w-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto">
                      <History className="h-8 w-8 text-slate-200" />
                   </div>
                   <p className="text-sm font-black text-slate-400 uppercase tracking-widest">No history packets found.</p>
                 </div>
               ) : (
                 <div className="space-y-6">
                   {history.map((req) => (
                     <div key={req._id} className="relative group rounded-[2rem] bg-white border border-slate-100 p-8 shadow-sm hover:shadow-xl transition-all duration-300 border-l-[6px] border-l-slate-900">
                        <div className="flex flex-col md:flex-row gap-6 md:items-center justify-between">
                           <div className="space-y-3">
                              <div className="flex items-center gap-2">
                                <Calendar className="h-4 w-4 text-slate-400" />
                                <span className="text-sm font-black text-slate-900 italic">
                                  {new Date(req.startDate).toLocaleDateString()} - {new Date(req.endDate).toLocaleDateString()}
                                </span>
                              </div>
                              <p className="text-sm font-medium text-slate-500 leading-relaxed italic line-clamp-2">"{req.reason}"</p>
                           </div>
                           <div className="flex flex-col items-end gap-3">
                              <span className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest ${getStatusStyle(req.status)}`}>
                                {req.status}
                              </span>
                              {req.status === 'approved' && <CheckCircle className="h-5 w-5 text-emerald-500" />}
                              {req.status === 'rejected' && <XCircle className="h-5 w-5 text-rose-500" />}
                           </div>
                        </div>
                        {req.supervisorFeedback && (
                          <div className="mt-6 pt-6 border-t border-slate-50">
                             <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 italic">Supervisor Response:</p>
                             <p className="text-sm font-bold text-slate-700 bg-slate-50 p-4 rounded-xl border border-slate-100">"{req.supervisorFeedback}"</p>
                          </div>
                        )}
                     </div>
                   ))}
                 </div>
               )}
             </CardContent>
           </Card>
        </div>
      </div>
    </div>
  );
}
