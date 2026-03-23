import React, { useState, useEffect } from 'react';
import { getPendingConnections, respondToConnection } from '../services/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { User, Mail, IdCard, Building, MessageSquare, Check, X, Loader2, Users } from 'lucide-react';
import { notifyError, notifySuccess } from '../utils/toast';

export default function SupervisorConnections() {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState(null);

    useEffect(() => {
        fetchRequests();
    }, []);

    const fetchRequests = async () => {
        try {
            const { data } = await getPendingConnections();
            setRequests(data);
        } catch (error) {
            notifyError('Failed to fetch connection requests.', 'Load failed');
        } finally {
            setLoading(false);
        }
    };

    const handleAction = async (id, status) => {
        setProcessingId(id);
        try {
            await respondToConnection(id, status);
            notifySuccess(
                status === 'accepted' ? 'The supervisor request has been accepted.' : 'The supervisor request has been rejected.',
                status === 'accepted' ? 'Request accepted' : 'Request rejected'
            );
            setRequests(requests.filter(req => req._id !== id));
        } catch (error) {
            notifyError('Action failed', 'Update failed');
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
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-2 border-b border-slate-100">
                <div className="space-y-4">
                    <div className="w-16 h-16 bg-brand-primary/10 rounded-[20px] flex items-center justify-center border-2 border-brand-primary/20 shadow-inner">
                        <Users className="h-8 w-8 text-brand-primary" />
                    </div>
                    <div className="space-y-1">
                        <h1 className="text-4xl font-black text-slate-900 tracking-tight uppercase">Connection Control</h1>
                        <p className="text-slate-500 font-medium text-lg">
                            Review and authorize intern access requests for your department.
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

            {/* Requests List */}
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
                                <div className="flex flex-col lg:flex-row gap-8">
                                    {/* User Info */}
                                    <div className="flex items-start gap-6 lg:w-1/3">
                                        <div className="w-20 h-20 bg-slate-100 rounded-[24px] flex-shrink-0 flex items-center justify-center relative shadow-inner">
                                            <User className="h-10 w-10 text-slate-400" />
                                            <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-brand-primary rounded-lg border-4 border-white flex items-center justify-center">
                                                <div className="w-1.5 h-1.5 bg-white rounded-full animate-ping" />
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <h3 className="text-xl font-black text-slate-900 tracking-tight leading-none">{request.name}</h3>
                                            <div className="flex items-center gap-2">
                                                <Badge variant="secondary" className="bg-brand-primary/10 text-brand-primary border-none font-bold text-[10px] uppercase px-3 py-1 rounded-full italic">
                                                    Developer Intern
                                                </Badge>
                                            </div>
                                            <div className="space-y-1 pt-2">
                                                <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
                                                    <Mail className="h-3 w-3" /> {request.intern?.email || 'N/A'}
                                                </div>
                                                <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
                                                    <IdCard className="h-3 w-3" /> {request.idNumber}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Request Content */}
                                    <div className="flex-1 space-y-4">
                                        <div className="bg-slate-50 p-6 rounded-[24px]">
                                            <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3 flex items-center gap-2">
                                                <Building className="h-3 w-3" /> Deployment Department
                                            </div>
                                            <p className="text-sm font-black text-slate-900 mb-4">{request.department}</p>
                                            
                                            <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-3 flex items-center gap-2">
                                                <MessageSquare className="h-3 w-3" /> Intern's Message
                                            </div>
                                            <p className="text-sm font-medium text-slate-600 italic leading-relaxed">
                                                "{request.message || 'No additional message provided.'}"
                                            </p>
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex flex-row lg:flex-col justify-center gap-4 lg:w-48">
                                        <Button 
                                            disabled={processingId === request._id}
                                            onClick={() => handleAction(request._id, 'accepted')}
                                            className="flex-1 bg-brand-primary hover:bg-[#13A97D] text-white rounded-2xl h-14 font-black uppercase tracking-widest shadow-lg shadow-brand-primary/10 active:scale-95 transition-all"
                                        >
                                            {processingId === request._id ? <Loader2 className="h-5 w-5 animate-spin" /> : <Check className="h-6 w-6 mr-2" />}
                                            Accept
                                        </Button>
                                        <Button 
                                            disabled={processingId === request._id}
                                            variant="outline"
                                            onClick={() => handleAction(request._id, 'declined')}
                                            className="flex-1 border-2 border-slate-100 hover:bg-slate-50 rounded-2xl h-14 font-black uppercase tracking-widest active:scale-95 transition-all text-slate-400"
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
