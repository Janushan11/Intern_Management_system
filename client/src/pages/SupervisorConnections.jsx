import React, { useEffect, useState } from 'react';
import { getPendingConnections, respondToConnection } from '../services/api';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Building, Check, Loader2, Mail, MessageSquare, User, Users, X } from 'lucide-react';
import { notifyError, notifySuccess, notifyWarning } from '../utils/toast';

export default function SupervisorConnections() {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState(null);
    const [rejectionMessages, setRejectionMessages] = useState({});

    useEffect(() => {
        fetchRequests();
    }, []);

    const fetchRequests = async () => {
        try {
            const { data } = await getPendingConnections();
            setRequests(Array.isArray(data) ? data : []);
        } catch (error) {
            notifyError('Failed to fetch connection requests.', 'Load failed');
        } finally {
            setLoading(false);
        }
    };

    const handleAction = async (id, status) => {
        if (status === 'declined' && !String(rejectionMessages[id] || '').trim()) {
            notifyWarning('Please enter a rejection message before declining this request.', 'Message required');
            return;
        }

        setProcessingId(id);
        try {
            await respondToConnection(id, {
                status,
                rejectionMessage: rejectionMessages[id] || '',
            });
            notifySuccess(
                status === 'accepted' ? 'The supervisor request has been accepted.' : 'The supervisor request has been rejected.',
                status === 'accepted' ? 'Request accepted' : 'Request rejected',
            );
            setRequests((current) => current.filter((request) => request._id !== id));
        } catch (error) {
            notifyError(error.response?.data?.message || 'Action failed', 'Update failed');
        } finally {
            setProcessingId(null);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <Loader2 className="h-10 w-10 animate-spin text-brand-primary" />
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto space-y-12 py-8 px-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-2 border-b border-slate-100">
                <div className="space-y-4">
                    <div className="w-16 h-16 bg-brand-primary/10 rounded-[20px] flex items-center justify-center border-2 border-brand-primary/20 shadow-inner">
                        <Users className="h-8 w-8 text-brand-primary" />
                    </div>
                    <div className="space-y-1">
                        <h1 className="text-4xl font-black text-slate-900 tracking-tight uppercase">Connection Control</h1>
                        <p className="text-slate-500 font-medium text-lg">
                            Review supervision requests from interns in your company.
                        </p>
                    </div>
                </div>
                <div className="bg-slate-900 px-6 py-4 rounded-[24px] text-white shadow-xl shadow-slate-200">
                    <div className="text-[10px] font-black uppercase tracking-[0.2em] opacity-50 mb-1">Queue Status</div>
                    <div className="text-2xl font-black flex items-center gap-3">
                        {requests.length < 10 ? `0${requests.length}` : requests.length}
                        <span className="text-brand-primary">PENDING</span>
                    </div>
                </div>
            </div>

            {requests.length === 0 ? (
                <div className="bg-slate-50 rounded-[40px] p-20 text-center border-2 border-dashed border-slate-200">
                    <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
                        <Users className="h-10 w-10 text-slate-300" />
                    </div>
                    <h2 className="text-xl font-black text-slate-400 uppercase tracking-widest">Queue Empty</h2>
                    <p className="text-slate-400 font-medium mt-2">All connection requests have been processed.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-6">
                    {requests.map((request) => (
                        <Card key={request._id} className="rounded-[32px] border-slate-100 shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden bg-white/80 border-l-4 border-l-brand-primary">
                            <CardContent className="p-8">
                                <div className="flex flex-col gap-8">
                                    <div className="flex flex-col xl:flex-row gap-8">
                                        <div className="flex items-start gap-6 xl:w-1/3">
                                            <div className="w-20 h-20 bg-slate-100 rounded-[24px] flex-shrink-0 flex items-center justify-center relative shadow-inner">
                                                <User className="h-10 w-10 text-slate-400" />
                                                <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-brand-primary rounded-lg border-4 border-white flex items-center justify-center">
                                                    <div className="w-1.5 h-1.5 bg-white rounded-full animate-ping" />
                                                </div>
                                            </div>
                                            <div className="space-y-3">
                                                <h3 className="text-xl font-black text-slate-900 tracking-tight leading-none">{request.internId?.name || 'Intern'}</h3>
                                                <Badge variant="secondary" className="bg-brand-primary/10 text-brand-primary border-none font-bold text-[10px] uppercase px-3 py-1 rounded-full italic">
                                                    {request.hiredCompanyId || request.internId?.hiredCompanyId || 'Assigned Company'}
                                                </Badge>
                                                <div className="space-y-2 pt-2">
                                                    <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
                                                        <Mail className="h-3 w-3" /> {request.internId?.email || 'N/A'}
                                                    </div>
                                                    <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
                                                        <Building className="h-3 w-3" /> {request.department || 'Department not provided'}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex-1 space-y-4">
                                            <div className="bg-slate-50 p-6 rounded-[24px] space-y-4">
                                                <div>
                                                    <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Reference ID</div>
                                                    <p className="text-sm font-black text-slate-900">{request.idNumber || 'Not provided'}</p>
                                                </div>
                                                <div>
                                                    <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 flex items-center gap-2">
                                                        <MessageSquare className="h-3 w-3" /> Intern Message
                                                    </div>
                                                    <p className="text-sm font-medium text-slate-600 italic leading-relaxed">
                                                        "{request.message || 'No additional message provided.'}"
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="space-y-3">
                                                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Rejection Message</Label>
                                                <Textarea
                                                    value={rejectionMessages[request._id] || ''}
                                                    onChange={(e) => setRejectionMessages((current) => ({ ...current, [request._id]: e.target.value }))}
                                                    placeholder="Required only if you decline this request..."
                                                    className="rounded-[24px] bg-slate-50 border-none p-5 focus:ring-4 focus:ring-brand-primary/10 font-medium resize-none min-h-[110px]"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-col sm:flex-row gap-4 sm:justify-end">
                                        <Button
                                            disabled={processingId === request._id}
                                            onClick={() => handleAction(request._id, 'accepted')}
                                            className="bg-brand-primary hover:bg-[#13A97D] text-white rounded-2xl h-14 px-8 font-black uppercase tracking-widest shadow-lg shadow-brand-primary/10 active:scale-95 transition-all"
                                        >
                                            {processingId === request._id ? <Loader2 className="h-5 w-5 animate-spin" /> : <Check className="h-6 w-6 mr-2" />}
                                            Accept
                                        </Button>
                                        <Button
                                            disabled={processingId === request._id}
                                            variant="outline"
                                            onClick={() => handleAction(request._id, 'declined')}
                                            className="border-2 border-slate-100 hover:bg-slate-50 rounded-2xl h-14 px-8 font-black uppercase tracking-widest active:scale-95 transition-all text-slate-400"
                                        >
                                            <X className="h-6 w-6 mr-2" />
                                            Decline
                                        </Button>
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
