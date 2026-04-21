import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getMyConnectionStatus, getProfile, getSupervisors, createConnectionRequest } from '../services/api';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Building, CheckCircle, Loader2, Lock, Mail, MessageSquare, Send, User, Users } from 'lucide-react';
import { notifyError, notifyInfo, notifySuccess, notifyWarning } from '../utils/toast';

export default function ConnectSupervisor() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [connectionStatus, setConnectionStatus] = useState(null);
    const [profile, setProfile] = useState(null);
    const [hiredCompany, setHiredCompany] = useState('');
    const [supervisors, setSupervisors] = useState([]);
    const [selectedSupervisorId, setSelectedSupervisorId] = useState('');
    const [formData, setFormData] = useState({
        idNumber: '',
        department: '',
        message: '',
    });

    useEffect(() => {
        fetchConnectionFlow();
    }, []);

    const fetchConnectionFlow = async () => {
        try {
            const [{ data: statusData }, { data: profileData }] = await Promise.all([
                getMyConnectionStatus(),
                getProfile(),
            ]);

            setConnectionStatus(statusData);
            setProfile(profileData);

            if (statusData?.status === 'accepted') {
                notifySuccess('Your supervisor connection is already approved.', 'Connection accepted');
            } else if (statusData?.status === 'pending') {
                notifyInfo('A supervisor request is already pending review.', 'Request pending');
            } else if (statusData?.status === 'declined') {
                notifyWarning('Your previous supervisor request was declined. You can send a new one.', 'Request declined');
            }

            const companyId = String(profileData?.hiredCompanyId || '').trim();
            
            // Call supervisors with companyId if present, otherwise let backend resolve it
            const { data: supervisorResponse } = await getSupervisors(companyId ? { companyId } : {});
            
            const fetchedSupervisors = Array.isArray(supervisorResponse?.supervisors) 
                ? supervisorResponse.supervisors 
                : (Array.isArray(supervisorResponse) ? supervisorResponse : []);
            
            // FIXED: also fall back to profile.hiredCompanyId so company label
            // still shows correctly even when no supervisors exist yet
            const resolvedCompany =
                supervisorResponse?.companyName ||
                companyId ||
                profileData?.hiredCompanyId ||
                '';
            
            setSupervisors(fetchedSupervisors);
            setHiredCompany(resolvedCompany);
        } catch (error) {
            console.error('Failed to load supervisor connection flow', error);
            notifyError('Unable to load supervisors right now.', 'Load failed');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!selectedSupervisorId) {
            notifyWarning('Select a supervisor from your company before sending the request.', 'Supervisor required');
            return;
        }

        setSubmitting(true);
        try {
            await createConnectionRequest({
                supervisorId: selectedSupervisorId,
                idNumber: formData.idNumber,
                department: formData.department,
                message: formData.message,
            });
            notifySuccess('Your supervisor connection request was sent successfully.', 'Request sent');
            await fetchConnectionFlow();
        } catch (error) {
            const message = error.response?.data?.message || 'Failed to send request';
            if (message.toLowerCase().includes('pending') || message.toLowerCase().includes('active')) {
                notifyWarning(message, 'Already requested');
            } else {
                notifyError(message, 'Request failed');
            }
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <Loader2 className="h-10 w-10 animate-spin text-brand-primary" />
            </div>
        );
    }

    // NEW - also check profile directly to avoid empty display
    const hiredCompanyId = String(hiredCompany || profile?.hiredCompanyId || profile?.hiredCompany || '').trim();
    const selectedSupervisor = supervisors.find((item) => item._id === selectedSupervisorId);

    if (connectionStatus?.status === 'pending') {
        return (
            <div className="max-w-3xl mx-auto text-center space-y-8 py-12">
                <div className="w-24 h-24 bg-yellow-100 rounded-[32px] flex items-center justify-center mx-auto animate-pulse">
                    <Loader2 className="h-12 w-12 text-yellow-600 animate-spin" />
                </div>
                <div className="space-y-4">
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight uppercase">Connection Pending</h1>
                    <p className="text-slate-500 font-medium text-lg max-w-xl mx-auto">
                        Your request has been sent to <span className="text-slate-900 font-bold">{connectionStatus.supervisorId?.name || connectionStatus.supervisorEmail}</span>.
                        Please wait for their approval to unlock your full dashboard.
                    </p>
                </div>
                <Card className="rounded-[32px] border-slate-100 shadow-sm overflow-hidden text-left max-w-2xl mx-auto">
                    <CardHeader className="bg-slate-50/50 p-6 border-b border-slate-100">
                        <CardTitle className="text-sm font-black uppercase tracking-widest text-slate-400">Request Details</CardTitle>
                    </CardHeader>
                    <CardContent className="p-6 grid gap-4 md:grid-cols-2">
                        <div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Company</p>
                            <p className="mt-2 text-sm font-bold text-slate-700">{connectionStatus.hiredCompanyId || hiredCompanyId || 'Not assigned'}</p>
                        </div>
                        <div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Department</p>
                            <p className="mt-2 text-sm font-bold text-slate-700">{connectionStatus.department || 'Not provided'}</p>
                        </div>
                        <div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Reference ID</p>
                            <p className="mt-2 text-sm font-bold text-slate-700">{connectionStatus.idNumber || 'Not provided'}</p>
                        </div>
                        <div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Date Sent</p>
                            <p className="mt-2 text-sm font-bold text-slate-700">{new Date(connectionStatus.requestedAt || connectionStatus.createdAt).toLocaleDateString()}</p>
                        </div>
                    </CardContent>
                </Card>
                <Button variant="outline" className="rounded-2xl px-8" onClick={() => navigate('/')}>
                    Return to Home
                </Button>
            </div>
        );
    }

    if (connectionStatus?.status === 'accepted') {
        return (
            <div className="max-w-3xl mx-auto text-center space-y-8 py-12">
                <div className="w-24 h-24 bg-brand-primary/10 rounded-[32px] flex items-center justify-center mx-auto">
                    <CheckCircle className="h-12 w-12 text-brand-primary" />
                </div>
                <div className="space-y-4">
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight uppercase">Connection Verified</h1>
                    <p className="text-slate-500 font-medium text-lg max-w-xl mx-auto">
                        Your supervision link is active with <span className="text-slate-900 font-bold">{connectionStatus.supervisorId?.name || connectionStatus.supervisorEmail}</span>.
                    </p>
                </div>
                <Button className="bg-slate-900 hover:bg-slate-800 text-white rounded-2xl px-12 h-12 font-bold uppercase tracking-widest shadow-lg" onClick={() => navigate('/daily-diary')}>
                    Go to Diary
                </Button>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto space-y-12 py-8 px-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="text-center space-y-4">
                <div className="w-20 h-20 bg-brand-primary/10 rounded-[24px] flex items-center justify-center mx-auto border-2 border-brand-primary/20 shadow-inner">
                    <Users className="h-10 w-10 text-brand-primary" />
                </div>
                <div className="space-y-2">
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight uppercase">Supervisors in Your Company</h1>
                    <p className="text-slate-500 font-medium text-lg max-w-2xl mx-auto">
                        Request supervision only from the company where you were hired. One active supervisor connection is allowed at a time.
                    </p>
                </div>
            </div>

            {connectionStatus?.status === 'declined' && (
                <Card className="rounded-[32px] border-rose-100 bg-rose-50/60 shadow-sm">
                    <CardContent className="p-6">
                        <p className="text-[11px] font-black uppercase tracking-[0.18em] text-rose-500">Previous Request Rejected</p>
                        <p className="mt-3 text-sm font-semibold text-rose-900">
                            {connectionStatus.rejectionMessage || 'Your last request was rejected. You can choose another supervisor from your company and try again.'}
                        </p>
                    </CardContent>
                </Card>
            )}

            <div className="grid gap-8 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
                <Card className="rounded-[40px] border-slate-100 shadow-xl overflow-hidden bg-white/60 backdrop-blur-xl">
                    <CardHeader className="p-8 pb-0">
                        <CardTitle className="text-2xl font-black text-slate-900 uppercase">Available Supervisors</CardTitle>
                        <p className="text-sm font-medium text-slate-500">
                            Company: <span className="font-black text-slate-900">{hiredCompanyId || 'Not assigned'}</span>
                        </p>
                    </CardHeader>
                    <CardContent className="p-8">
                        {!hiredCompanyId ? (
                            <div className="rounded-[28px] border border-amber-100 bg-amber-50 p-8 text-center">
                                <p className="text-sm font-black uppercase tracking-widest text-amber-700">No hired company assigned to your account.</p>
                            </div>
                        ) : supervisors.length === 0 ? (
                            <div className="rounded-[28px] border border-slate-200 bg-slate-50 p-8 text-center">
                                <p className="text-sm font-black uppercase tracking-widest text-slate-500">No supervisors available for your company.</p>
                            </div>
                        ) : (
                            <div className="grid gap-5">
                                {supervisors.map((supervisor) => {
                                    const isSelected = selectedSupervisorId === supervisor._id;

                                    return (
                                        <button
                                            key={supervisor._id}
                                            type="button"
                                            onClick={() => setSelectedSupervisorId(supervisor._id)}
                                            className={`w-full rounded-[28px] border p-6 text-left transition-all ${
                                                isSelected
                                                    ? 'border-brand-primary bg-brand-primary/5 shadow-lg shadow-brand-primary/10'
                                                    : 'border-slate-200 bg-white hover:border-brand-primary/40 hover:shadow-md'
                                            }`}
                                        >
                                            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                                                <div className="space-y-3">
                                                    <div className="flex items-center gap-3">
                                                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100">
                                                            <User className="h-5 w-5 text-slate-500" />
                                                        </div>
                                                        <div>
                                                            <h3 className="text-lg font-black text-slate-900">{supervisor.name}</h3>
                                                            <p className="text-xs font-black uppercase tracking-widest text-brand-primary">{supervisor.jobTitle || 'Supervisor'}</p>
                                                        </div>
                                                    </div>
                                                    <div className="grid gap-2 sm:grid-cols-2">
                                                        <p className="text-sm font-semibold text-slate-600 flex items-center gap-2"><Building className="h-4 w-4 text-slate-400" />{supervisor.department || 'Department not set'}</p>
                                                        <p className="text-sm font-semibold text-slate-600 flex items-center gap-2"><Mail className="h-4 w-4 text-slate-400" />{supervisor.email}</p>
                                                    </div>
                                                    {supervisor.areaOfSupervision && (
                                                        <p className="text-sm font-medium text-slate-500">{supervisor.areaOfSupervision}</p>
                                                    )}
                                                </div>
                                                <div className={`inline-flex h-11 items-center rounded-2xl px-5 text-xs font-black uppercase tracking-widest ${isSelected ? 'bg-brand-primary text-white' : 'bg-slate-100 text-slate-500'}`}>
                                                    {isSelected ? 'Selected' : 'Request Supervision'}
                                                </div>
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </CardContent>
                </Card>

                <Card className="rounded-[40px] border-slate-100 shadow-xl overflow-hidden bg-white">
                    <CardHeader className="p-8 pb-0">
                        <CardTitle className="text-2xl font-black text-slate-900 uppercase">Request Details</CardTitle>
                    </CardHeader>
                    <CardContent className="p-8">
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="rounded-[24px] bg-slate-50 p-5">
                                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Selected Supervisor</p>
                                <p className="mt-3 text-base font-black text-slate-900">{selectedSupervisor?.name || 'Choose a supervisor from the list'}</p>
                                <p className="mt-2 text-sm font-medium text-slate-500">{selectedSupervisor?.email || 'Only supervisors from your hired company are shown here.'}</p>
                            </div>

                            <div className="space-y-3">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2 px-1">
                                    <Send className="h-3 w-3" /> Reference ID
                                </Label>
                                <Input
                                    value={formData.idNumber}
                                    onChange={(e) => setFormData({ ...formData, idNumber: e.target.value })}
                                    className="rounded-2xl bg-slate-50 border-none h-14 focus:ring-4 focus:ring-brand-primary/10 font-bold"
                                    placeholder="e.g. 2023-CS-001"
                                />
                            </div>

                            <div className="space-y-3">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2 px-1">
                                    <Building className="h-3 w-3" /> Department
                                </Label>
                                <Input
                                    value={formData.department}
                                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                                    className="rounded-2xl bg-slate-50 border-none h-14 focus:ring-4 focus:ring-brand-primary/10 font-bold"
                                    placeholder="e.g. Software Engineering"
                                />
                            </div>

                            <div className="space-y-3">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2 px-1">
                                    <MessageSquare className="h-3 w-3" /> Request Message
                                </Label>
                                <Textarea
                                    value={formData.message}
                                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                    rows={5}
                                    className="rounded-[24px] bg-slate-50 border-none p-5 focus:ring-4 focus:ring-brand-primary/10 font-medium resize-none"
                                    placeholder="Introduce yourself and explain what support you need..."
                                />
                            </div>

                            <Button
                                type="submit"
                                disabled={submitting || !hiredCompanyId || supervisors.length === 0}
                                className="w-full bg-brand-primary hover:bg-[#13A97D] text-white rounded-2xl h-16 text-lg font-black uppercase tracking-widest shadow-lg shadow-brand-primary/20 transition-all active:scale-95 flex items-center justify-center gap-3"
                            >
                                {submitting ? <Loader2 className="h-6 w-6 animate-spin" /> : <Send className="h-6 w-6" />}
                                Request Supervision
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="p-8 bg-white rounded-[32px] border border-slate-100 shadow-sm space-y-4">
                    <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center">
                        <Building className="h-6 w-6 text-blue-500" />
                    </div>
                    <h3 className="text-sm font-black uppercase tracking-tight">1. Company Match</h3>
                    <p className="text-xs text-slate-500 font-medium leading-relaxed">Only supervisors from your hired company are visible in this list.</p>
                </div>
                <div className="p-8 bg-white rounded-[32px] border border-slate-100 shadow-sm space-y-4">
                    <div className="w-12 h-12 bg-yellow-50 rounded-xl flex items-center justify-center">
                        <Send className="h-6 w-6 text-yellow-600" />
                    </div>
                    <h3 className="text-sm font-black uppercase tracking-tight">2. Request Review</h3>
                    <p className="text-xs text-slate-500 font-medium leading-relaxed">The selected supervisor receives your request and can accept or reject it.</p>
                </div>
                <div className="p-8 bg-white rounded-[32px] border border-slate-100 shadow-sm space-y-4">
                    <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center">
                        <Lock className="h-6 w-6 text-green-500" />
                    </div>
                    <h3 className="text-sm font-black uppercase tracking-tight">3. One Active Link</h3>
                    <p className="text-xs text-slate-500 font-medium leading-relaxed">Once approved, your supervisor connection becomes the only active supervision link on your account.</p>
                </div>
            </div>
        </div>
    );
}
