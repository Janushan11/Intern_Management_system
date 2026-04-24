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
                <div className="text-center">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-teal-600 rounded-full mb-4">
                        <Loader2 className="h-10 w-10 animate-spin text-white" />
                    </div>
                    <p className="text-gray-700 font-medium">Please wait while connection requests are being loaded...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto space-y-12 py-8 px-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="bg-gradient-to-r from-teal-50 to-cyan-50 rounded-xl p-8 border border-teal-100 mb-8">
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                    <div className="space-y-4">
                        <div className="flex items-center gap-4">
                            <div className="p-4 bg-teal-600 rounded-xl shadow-lg">
                                <Users className="h-8 w-8 text-white" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900 mb-1">Connection Requests</h1>
                                <p className="text-gray-600 font-medium">
                                   Manage and review supervision requests submitted by interns in your organization..
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="bg-gradient-to-r from-teal-600 to-cyan-600 px-8 py-6 rounded-xl text-white shadow-xl">
                        <div className="text-xs font-semibold uppercase tracking-wider opacity-80 mb-2">Queue Status</div>
                        <div className="text-3xl font-bold flex items-center gap-3">
                            {requests.length < 10 ? `0${requests.length}` : requests.length}
                            <span className="text-teal-300">PENDING</span>
                        </div>
                    </div>
                </div>
            </div>

            {requests.length === 0 ? (
                <div className="bg-gradient-to-br from-gray-50 to-teal-50 rounded-xl p-16 text-center border border-gray-200">
                    <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
                        <Users className="h-12 w-12 text-teal-300" />
                    </div>
                    <div className="bg-white rounded-xl p-6 shadow-md max-w-md mx-auto">
                        <h2 className="text-2xl font-bold text-gray-700 mb-2">No Pending Requests</h2>
                        <p className="text-gray-500">All connection requests have been processed. Check back later for new requests.</p>
                    </div>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-8">
                    {requests.map((request) => (
                        <Card key={request._id} data-testid="connection-request-card" className="bg-white border-0 shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden rounded-xl">
                            <div className="bg-gradient-to-r from-teal-50 to-cyan-50 px-6 py-4 border-b border-teal-100">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-teal-600 rounded-lg">
                                        <User className="h-5 w-5 text-white" />
                                    </div>
                                    <h3 className="text-xl font-bold text-gray-900">Connection Request</h3>
                                    <div className="ml-auto">
                                        <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200 font-semibold text-xs px-3 py-1 rounded-full">
                                            Pending Review
                                        </Badge>
                                    </div>
                                </div>
                            </div>
                            <CardContent className="p-8">
                                <div className="flex flex-col gap-8">
                                    <div className="flex flex-col xl:flex-row gap-8">
                                        <div className="flex items-start gap-6 xl:w-1/3">
                                            <div className="w-20 h-20 bg-gradient-to-br from-teal-100 to-cyan-100 rounded-xl flex-shrink-0 flex items-center justify-center relative shadow-lg">
                                                <User className="h-10 w-10 text-teal-600" />
                                                <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-emerald-500 rounded-lg border-4 border-white flex items-center justify-center">
                                                    <div className="w-1.5 h-1.5 bg-white rounded-full animate-ping" />
                                                </div>
                                            </div>
                                            <div className="space-y-3">
                                                <h3 className="text-2xl font-bold text-gray-900 leading-none">{request.internId?.name || 'Intern'}</h3>
                                                <Badge className="bg-gray-900 text-white border-gray-800 font-semibold text-xs px-3 py-1 rounded-full">
                                                    {request.hiredCompanyId || request.internId?.hiredCompanyId || 'Assigned Company'}
                                                </Badge>
                                                <div className="space-y-3 pt-2">
                                                    <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
                                                        <Mail className="h-4 w-4 text-teal-500" /> {request.internId?.email || 'N/A'}
                                                    </div>
                                                    <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
                                                        <Building className="h-4 w-4 text-teal-500" /> {request.department || 'Department not provided'}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex-1 space-y-6">
                                            <div className="bg-gradient-to-br from-gray-50 to-teal-50 p-6 rounded-xl space-y-6 border border-gray-200">
                                                <div>
                                                    <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-2">
                                                        <div className="w-2 h-2 bg-teal-500 rounded-full"></div>
                                                        Reference ID
                                                    </div>
                                                    <p className="text-lg font-bold text-gray-900">{request.idNumber || 'Not provided'}</p>
                                                </div>
                                                <div>
                                                    <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
                                                        <MessageSquare className="h-4 w-4 text-teal-500" />
                                                        Intern Message
                                                    </div>
                                                    <div className="bg-white p-4 rounded-lg border border-gray-200">
                                                        <p className="text-gray-700 leading-relaxed italic">
                                                            "{request.message || 'No additional message provided.'}"
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="space-y-3">
                                                <Label className="text-xs font-semibold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                                                    <div className="w-2 h-2 bg-rose-500 rounded-full"></div>
                                                    Rejection Message <span className="text-rose-500">*</span>
                                                </Label>
                                                <Textarea
                                                    value={rejectionMessages[request._id] || ''}
                                                    onChange={(e) => setRejectionMessages((current) => ({ ...current, [request._id]: e.target.value }))}
                                                    placeholder="Required only if you decline this request..."
                                                    className="bg-gray-50 border-2 border-gray-200 rounded-xl p-4 focus:ring-2 focus:ring-teal-500 focus:border-teal-500 font-medium resize-none min-h-[120px] transition-all duration-200"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-col sm:flex-row gap-4 sm:justify-end pt-4 border-t border-gray-200">
                                        <Button
                                            disabled={processingId === request._id}
                                            onClick={() => handleAction(request._id, 'accepted')}
                                            className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl h-12 px-6 font-semibold shadow-lg shadow-emerald-500/20 transition-all duration-200 flex items-center gap-2"
                                        >
                                            {processingId === request._id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                                            Accept Request
                                        </Button>
                                        <Button
                                            disabled={processingId === request._id}
                                            variant="outline"
                                            onClick={() => handleAction(request._id, 'declined')}
                                            className="border-2 border-rose-200 hover:bg-rose-50 text-rose-600 rounded-xl h-12 px-6 font-semibold transition-all duration-200 flex items-center gap-2"
                                        >
                                            <X className="h-4 w-4" />
                                            Decline Request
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
