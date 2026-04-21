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
      <section className="mb-12">
        <div className="bg-gradient-to-r from-teal-50 to-cyan-50 rounded-xl p-8 border border-teal-100">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="p-4 bg-teal-600 rounded-xl shadow-lg">
                  <Calendar className="h-8 w-8 text-white" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-1">Leave Requests</h1>
                  <p className="text-gray-600 font-medium">
                    Review and manage intern absence requests
                  </p>
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-r from-teal-600 to-cyan-600 px-8 py-6 rounded-xl text-white shadow-xl">
              <div className="text-xs font-semibold uppercase tracking-wider opacity-80 mb-2">Queue Status</div>
              <div className="text-3xl font-bold flex items-center gap-3">
                {requests.length < 10 ? `0${requests.length}` : requests.length}
                <span className="text-teal-200">PENDING</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {requests.length === 0 ? (
        <div className="bg-gradient-to-br from-gray-50 to-teal-50 rounded-xl p-16 text-center border border-gray-200">
          <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
            <Calendar className="h-12 w-12 text-teal-300" />
          </div>
          <div className="bg-white rounded-xl p-6 shadow-md max-w-md mx-auto">
            <h2 className="text-2xl font-bold text-gray-700 mb-2">No Pending Requests</h2>
            <p className="text-gray-500">All leave requests have been processed. Check back later for new requests.</p>
          </div>
        </div>
      ) : (
        <div className="grid gap-10 pb-12">
          {requests.map((req) => (
            <Card key={req._id} className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-200 overflow-hidden">
              <CardContent className="p-10">
                <div className="flex flex-col lg:flex-row gap-10">
                  {/* Intern Info */}
                  <div className="lg:w-1/3 space-y-6">
                    <div className="bg-gradient-to-r from-teal-50 to-cyan-50 px-6 py-4 rounded-xl border border-teal-100">
                      <div className="flex items-center gap-4">
                        <div className="w-20 h-20 bg-gradient-to-br from-teal-100 to-cyan-100 rounded-xl flex-shrink-0 flex items-center justify-center relative shadow-lg">
                          <User className="h-10 w-10 text-teal-600" />
                          <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-amber-500 rounded-lg border-4 border-white flex items-center justify-center">
                            <div className="w-1.5 h-1.5 bg-white rounded-full animate-ping" />
                          </div>
                        </div>
                        <div>
                          <h3 className="text-2xl font-bold text-gray-900">{req.internId?.name}</h3>
                          <div className="bg-gray-900 text-white px-3 py-1 rounded-full text-xs font-semibold inline-block">
                            {req.internId?.university || 'Assigned Company'}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="bg-gradient-to-br from-gray-50 to-teal-50 p-6 rounded-xl space-y-6 border border-gray-200">
                      <div>
                        <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-2">
                          <div className="w-2 h-2 bg-teal-500 rounded-full"></div>
                          Request ID
                        </div>
                        <p className="text-lg font-bold text-gray-900">
                          {req.internId?.name?.split(' ')[0] || 'INTERN'}-{new Date(req.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </p>
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-teal-500" />
                          Leave Duration
                        </div>
                        <div className="flex items-center gap-3 text-sm font-bold text-gray-600">
                          <Calendar className="h-5 w-5 text-teal-500" />
                          {calculateDays(req.startDate, req.endDate)} Working Day(s)
                        </div>
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-2">
                          <div className="w-2 h-2 bg-teal-500 rounded-full"></div>
                          Leave Period
                        </div>
                        <div className="bg-white p-4 rounded-lg border border-gray-200 space-y-2">
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-500 font-medium">Start Date:</span>
                            <span className="text-gray-900 font-bold">{new Date(req.startDate).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</span>
                          </div>
                          <div className="flex justify-between items-center text-sm">
                            <span className="text-gray-500 font-medium">End Date:</span>
                            <span className="text-gray-900 font-bold">{new Date(req.endDate).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Submission Content */}
                  <div className="flex-1 space-y-6">
                    <div className="space-y-4">
                       <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-2">
                         <Briefcase className="h-4 w-4 text-teal-500" />
                         Leave Justification
                       </div>
                       <div className="bg-gradient-to-br from-gray-50 to-teal-50 p-6 rounded-lg border border-gray-200">
                         <p className="text-gray-700 leading-relaxed italic">
                           "{req.reason}"
                         </p>
                       </div>
                    </div>

                    <div className="space-y-4 pt-6 border-t border-gray-200">
                       <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-2">
                         <div className="w-2 h-2 bg-teal-500 rounded-full"></div>
                         Supervisor Response (Optional)
                       </div>
                       <Textarea 
                         placeholder="Provide feedback or additional instructions..." 
                         className="rounded-xl bg-gray-50 border border-gray-200 p-4 text-gray-700 focus:ring-4 focus:ring-teal-500/10 min-h-[100px] focus:border-teal-500"
                         value={feedback[req._id] || ''}
                         onChange={(e) => setFeedback({...feedback, [req._id]: e.target.value})}
                       />
                    </div>

                    <div className="flex gap-4 pt-6">
                      <Button 
                        disabled={processingId === req._id}
                        onClick={() => handleAction(req._id, 'approved')}
                        className="flex-1 h-14 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-bold rounded-xl shadow-lg transition-all duration-200 active:scale-95"
                      >
                        {processingId === req._id ? <Loader2 className="h-5 w-5 animate-spin" /> : <Check className="h-5 w-5 mr-2" />}
                        Approve Request
                      </Button>
                      <Button 
                        disabled={processingId === req._id}
                        onClick={() => handleAction(req._id, 'rejected')}
                        className="flex-1 h-14 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white font-bold rounded-xl shadow-lg transition-all duration-200 active:scale-95"
                      >
                        <X className="h-5 w-5 mr-2" />
                        Decline Request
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
