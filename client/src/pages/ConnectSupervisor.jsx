import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { createConnectionRequest, getMyConnectionStatus } from '../services/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { User, IdCard, Building, Mail, Send, CheckCircle, Lock, MessageSquare, Loader2 } from 'lucide-react';
import { notifyError, notifyInfo, notifySuccess, notifyWarning } from '../utils/toast';

export default function ConnectSupervisor() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [connectionStatus, setConnectionStatus] = useState(null);
    const [formData, setFormData] = useState({
        name: user?.name || '',
        idNumber: '',
        department: '',
        supervisorEmail: '',
        message: ''
    });

    useEffect(() => {
        fetchStatus();
    }, []);

    const fetchStatus = async () => {
        try {
            const { data } = await getMyConnectionStatus();
            setConnectionStatus(data);
            if (data?.status === 'accepted') {
                notifySuccess('Your supervisor connection is already approved.', 'Connection accepted');
            } else if (data?.status === 'pending') {
                notifyInfo('A supervisor request is already pending review.', 'Request pending');
            } else if (data?.status === 'declined') {
                notifyWarning('Your previous supervisor request was declined. You can send a new one.', 'Request declined');
            }
        } catch (error) {
            console.error('Failed to fetch connection status');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await createConnectionRequest(formData);
            notifySuccess('Your supervisor connection request was sent successfully.', 'Request sent');
            fetchStatus();
        } catch (error) {
            const message = error.response?.data?.message || 'Failed to send request';
            if (message.toLowerCase().includes('already')) {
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

    if (connectionStatus && connectionStatus.status === 'pending') {
        return (
            <div className="max-w-2xl mx-auto text-center space-y-8 py-12">
                <div className="w-24 h-24 bg-yellow-100 rounded-[32px] flex items-center justify-center mx-auto animate-pulse">
                    <Loader2 className="h-12 w-12 text-yellow-600 animate-spin" />
                </div>
                <div className="space-y-4">
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight uppercase">Connection Pending</h1>
                    <p className="text-slate-500 font-medium text-lg max-w-md mx-auto">
                        Your request has been sent to <span className="text-slate-900 font-bold">{connectionStatus.supervisorEmail}</span>. 
                        Please wait for their approval to unlock your full dashboard.
                    </p>
                </div>
                <Card className="rounded-[32px] border-slate-100 shadow-sm overflow-hidden text-left max-w-md mx-auto">
                    <CardHeader className="bg-slate-50/50 p-6 border-b border-slate-100">
                        <CardTitle className="text-sm font-black uppercase tracking-widest text-slate-400">Request Details</CardTitle>
                    </CardHeader>
                    <CardContent className="p-6 space-y-4">
                        <div className="flex justify-between items-center">
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">ID Number</span>
                            <span className="text-sm font-bold text-slate-700">{connectionStatus.idNumber}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Department</span>
                            <span className="text-sm font-bold text-slate-700">{connectionStatus.department}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Date Sent</span>
                            <span className="text-sm font-bold text-slate-700">{new Date(connectionStatus.dateSent).toLocaleDateString()}</span>
                        </div>
                    </CardContent>
                </Card>
                <Button variant="outline" className="rounded-2xl px-8" onClick={() => navigate('/')}>
                    Return to Home
                </Button>
            </div>
        );
    }

    if (connectionStatus && connectionStatus.status === 'accepted') {
        return (
            <div className="max-w-2xl mx-auto text-center space-y-8 py-12">
                <div className="w-24 h-24 bg-brand-primary/10 rounded-[32px] flex items-center justify-center mx-auto">
                    <CheckCircle className="h-12 w-12 text-brand-primary" />
                </div>
                <div className="space-y-4">
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight uppercase">Connection Verified</h1>
                    <p className="text-slate-500 font-medium text-lg max-w-md mx-auto">
                        Your supervisor has accepted your connection request. Your full system access is now enabled.
                    </p>
                </div>
                <Button className="bg-slate-900 hover:bg-slate-800 text-white rounded-2xl px-12 h-12 font-bold uppercase tracking-widest shadow-lg" onClick={() => navigate('/')}>
                    Enter Dashboard
                </Button>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto space-y-12 py-8 px-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header */}
            <div className="text-center space-y-4">
                <div className="w-20 h-20 bg-brand-primary/10 rounded-[24px] flex items-center justify-center mx-auto border-2 border-brand-primary/20 shadow-inner">
                    <Send className="h-10 w-10 text-brand-primary" />
                </div>
                <div className="space-y-2">
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight uppercase">Establish Connection</h1>
                    <p className="text-slate-500 font-medium text-lg max-w-xl mx-auto">
                        Link your profile to a supervisor to unlock your daily diary and performance tracking modules.
                    </p>
                </div>
            </div>

            {/* Form Card */}
            <Card className="rounded-[40px] border-slate-100 shadow-xl overflow-hidden bg-white/50 backdrop-blur-xl">
                <CardContent className="p-10">
                    <form onSubmit={handleSubmit} className="space-y-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-3">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2 px-1">
                                    <User className="h-3 w-3" /> Full Identity Name
                                </Label>
                                <Input 
                                    value={formData.name}
                                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                                    required
                                    className="rounded-2xl bg-slate-50 border-none h-14 focus:ring-4 focus:ring-brand-primary/10 font-bold"
                                    placeholder="Enter your full name"
                                />
                            </div>
                            <div className="space-y-3">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2 px-1">
                                    <IdCard className="h-3 w-3" /> Student ID / Reference
                                </Label>
                                <Input 
                                    value={formData.idNumber}
                                    onChange={(e) => setFormData({...formData, idNumber: e.target.value})}
                                    required
                                    className="rounded-2xl bg-slate-50 border-none h-14 focus:ring-4 focus:ring-brand-primary/10 font-bold"
                                    placeholder="e.g. 2023-CS-001"
                                />
                            </div>
                            <div className="space-y-3">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2 px-1">
                                    <Building className="h-3 w-3" /> Technical Department
                                </Label>
                                <Input 
                                    value={formData.department}
                                    onChange={(e) => setFormData({...formData, department: e.target.value})}
                                    required
                                    className="rounded-2xl bg-slate-50 border-none h-14 focus:ring-4 focus:ring-brand-primary/10 font-bold"
                                    placeholder="e.g. Software Engineering"
                                />
                            </div>
                            <div className="space-y-3">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2 px-1">
                                    <Mail className="h-3 w-3" /> Supervisor Destination Email
                                </Label>
                                <Input 
                                    type="email"
                                    value={formData.supervisorEmail}
                                    onChange={(e) => setFormData({...formData, supervisorEmail: e.target.value})}
                                    required
                                    className="rounded-2xl bg-slate-50 border-none h-14 focus:ring-4 focus:ring-brand-primary/10 font-bold"
                                    placeholder="supervisor@domain.com"
                                />
                            </div>
                        </div>

                        <div className="space-y-3">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2 px-1">
                                <MessageSquare className="h-3 w-3" /> Opening Connection Message (Optional)
                            </Label>
                            <Textarea 
                                value={formData.message}
                                onChange={(e) => setFormData({...formData, message: e.target.value})}
                                rows={4}
                                className="rounded-[24px] bg-slate-50 border-none p-5 focus:ring-4 focus:ring-brand-primary/10 font-medium resize-none"
                                placeholder="Introduce yourself to your supervisor..."
                            />
                        </div>

                        <div className="pt-4">
                            <Button 
                                type="submit" 
                                disabled={submitting}
                                className="w-full bg-brand-primary hover:bg-[#13A97D] text-white rounded-2xl h-16 text-lg font-black uppercase tracking-widest shadow-lg shadow-brand-primary/20 transition-all active:scale-95 flex items-center justify-center gap-3"
                            >
                                {submitting ? <Loader2 className="h-6 w-6 animate-spin" /> : <Send className="h-6 w-6" />}
                                Initiate Connection
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>

            {/* Workflow Info */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="p-8 bg-white rounded-[32px] border border-slate-100 shadow-sm space-y-4">
                    <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center">
                        <Mail className="h-6 w-6 text-blue-500" />
                    </div>
                    <h3 className="text-sm font-black uppercase tracking-tight">1. Transmit Data</h3>
                    <p className="text-xs text-slate-500 font-medium leading-relaxed">Your supervisor receives your encrypted connection packet via the centralized hub.</p>
                </div>
                <div className="p-8 bg-white rounded-[32px] border border-slate-100 shadow-sm space-y-4">
                    <div className="w-12 h-12 bg-yellow-50 rounded-xl flex items-center justify-center">
                        <CheckCircle className="h-6 w-6 text-yellow-500" />
                    </div>
                    <h3 className="text-sm font-black uppercase tracking-tight">2. Manual Review</h3>
                    <p className="text-xs text-slate-500 font-medium leading-relaxed">The destination supervisor audits your credentials and decides on acceptance.</p>
                </div>
                <div className="p-8 bg-white rounded-[32px] border border-slate-100 shadow-sm space-y-4">
                    <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center">
                        <Lock className="h-6 w-6 text-green-500" />
                    </div>
                    <h3 className="text-sm font-black uppercase tracking-tight">3. System Unlock</h3>
                    <p className="text-xs text-slate-500 font-medium leading-relaxed">Once verified, your system access keys are activated and diary feed is unlocked.</p>
                </div>
            </div>
        </div>
    );
}
