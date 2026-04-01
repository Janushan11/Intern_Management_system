import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { createConnectionRequest, getMyConnectionStatus, deleteConnectionRequest, updateConnectionRequest } from '../services/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../components/ui/dialog';
import { User, IdCard, Building, Mail, Send, CheckCircle, XCircle, Lock, MessageSquare, Loader2, Trash2, ArrowRight, UserPlus, Edit } from 'lucide-react';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';

export default function ConnectSupervisor() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [connectionStatus, setConnectionStatus] = useState(null);
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const [showUpdateDialog, setShowUpdateDialog] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [updating, setUpdating] = useState(false);
    const [isUpdateMode, setIsUpdateMode] = useState(false);
    const [connectionId, setConnectionId] = useState(null);
    const [errors, setErrors] = useState({});
    const [formData, setFormData] = useState({
        name: user?.name || '',
        idNumber: '',
        department: '',
        supervisorEmail: '',
        message: ''
    });

    useEffect(() => {
        console.log('ConnectSupervisor - Current authenticated user:', user?.email);
        console.log('ConnectSupervisor - User ID:', user?._id);
        fetchStatus();
    }, []);

    // Monitor connection status changes and redirect when accepted
    useEffect(() => {
        if (connectionStatus && connectionStatus.status === 'accepted') {
            console.log('Connection accepted! Showing success page...');
            toast.success('Connection accepted! Click "Go to Diary Now" to continue.');
        }
    }, [connectionStatus, navigate]);

    // Poll for status changes when pending
    useEffect(() => {
        let intervalId;
        
        if (connectionStatus && connectionStatus.status === 'pending') {
            console.log('Starting polling for status changes...');
            // Check for status changes every 5 seconds
            intervalId = setInterval(() => {
                console.log('Polling for status changes...');
                fetchStatus();
            }, 5000);
        }
        
        // Stop polling if status is no longer pending
        if (connectionStatus && (connectionStatus.status === 'accepted' || connectionStatus.status === 'declined')) {
            if (intervalId) {
                clearInterval(intervalId);
                console.log('Stopped polling - status changed to:', connectionStatus.status);
            }
        }
        
        return () => {
            if (intervalId) {
                clearInterval(intervalId);
                console.log('Stopped polling');
            }
        };
    }, [connectionStatus]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        let filteredValue = value;

        if (name === 'name') {
            // Allow only letters and spaces, max 50 characters
            filteredValue = value.replace(/[^a-zA-Z\s]/g, '').slice(0, 50);
        } else if (name === 'idNumber') {
            // Max 15 characters
            filteredValue = value.slice(0, 15);
        } else if (name === 'department') {
            // Max 20 characters
            filteredValue = value.slice(0, 20);
        } else if (name === 'message') {
            // Max 150 characters
            filteredValue = value.slice(0, 150);
        }

        setFormData({ ...formData, [name]: filteredValue });
        
        // Clear error for this field when user starts typing
        if (errors[name]) {
            setErrors({ ...errors, [name]: '' });
        }
    };

    const validateForm = () => {
        const newErrors = {};

        // Name validation
        if (!formData.name.trim()) {
            newErrors.name = 'Name is required';
        } else if (formData.name.length < 2) {
            newErrors.name = 'Name must be at least 2 characters';
        }

        // ID Number validation
        if (!formData.idNumber.trim()) {
            newErrors.idNumber = 'ID Number is required';
        }

        // Department validation
        if (!formData.department.trim()) {
            newErrors.department = 'Department is required';
        }

        // Email validation - more strict
        if (!formData.supervisorEmail.trim()) {
            newErrors.supervisorEmail = 'Supervisor email is required';
        } else if (formData.supervisorEmail.endsWith('.')) {
            newErrors.supervisorEmail = 'Email cannot end with a dot';
        } else if (formData.supervisorEmail.includes('..')) {
            newErrors.supervisorEmail = 'Email cannot contain consecutive dots';
        } else {
            // Basic email validation (without trailing dot check since we already checked)
            // Require at least 3 characters for TLD to reject .co, .in, .us etc.
            const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{3,}$/;
            if (!emailRegex.test(formData.supervisorEmail)) {
                newErrors.supervisorEmail = 'Please enter a valid email address (e.g., supervisor@domain.com)';
            }
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const fetchStatus = async () => {
        try {
            console.log('Fetching connection status...');
            const { data } = await getMyConnectionStatus();
            console.log('Connection status data:', data);
            console.log('Connection details:', {
                id: data?._id,
                supervisorEmail: data?.supervisorEmail,
                status: data?.status,
                declineReason: data?.declineReason,
                name: data?.name,
                idNumber: data?.idNumber,
                department: data?.department,
                message: data?.message
            });
            
            // Check if status changed to declined
            if (data && data.status === 'declined' && connectionStatus && connectionStatus.status !== 'declined') {
                toast.error('Your connection request has been declined');
            }
            
            setConnectionStatus(data);
        } catch (error) {
            console.error('Failed to fetch connection status:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Validate form first
        if (!validateForm()) {
            toast.error('Please fix the errors in the form');
            return;
        }

        console.log('=== SUBMIT START ===');
        console.log('isUpdateMode:', isUpdateMode);
        console.log('connectionId:', connectionId);
        console.log('formData:', formData);

        setSubmitting(true);
        try {
            if (isUpdateMode) {
                console.log('Updating connection request...');
                // Pass connectionId as separate parameter
                const result = await updateConnectionRequest(connectionId, formData);
                console.log('Update result:', result);
                toast.success('Connection request updated successfully!');
                setIsUpdateMode(false);
                setConnectionId(null);
            } else {
                console.log('Creating new connection request...');
                const result = await createConnectionRequest(formData);
                console.log('Create result:', result);
                toast.success('Connection request sent successfully!');
            }
            console.log('Calling fetchStatus after submit...');
            // Add small delay to ensure backend has processed the update
            setTimeout(() => {
                fetchStatus();
            }, 500);
        } catch (error) {
            console.error('Submit error:', error);
            console.error('Error response:', error.response);
            console.error('Error data:', error.response?.data);
            toast.error(error.response?.data?.message || 'Failed to submit request');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async () => {
        setDeleting(true);
        try {
            await deleteConnectionRequest();
            toast.success('Connection request deleted successfully!');
            setConnectionStatus(null);
            setShowDeleteDialog(false);
            setIsUpdateMode(false);
            setConnectionId(null);
            // Clear form data to show empty form
            setFormData({
                name: user?.name || '',
                idNumber: '',
                department: '',
                supervisorEmail: '',
                message: ''
            });
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to delete request');
        } finally {
            setDeleting(false);
        }
    };

    const handleUpdate = () => {
        // Populate form with existing connection data
        if (connectionStatus) {
            setConnectionId(connectionStatus._id);
            setFormData({
                name: connectionStatus.name || user?.name || '',
                idNumber: connectionStatus.idNumber || '',
                department: connectionStatus.department || '',
                supervisorEmail: connectionStatus.supervisorEmail || '',
                message: connectionStatus.message || ''
            });
            // Clear connection status to show the form
            setConnectionStatus(null);
            setShowUpdateDialog(false);
            setIsUpdateMode(true);
            toast.success('Form populated with existing data. Make your changes and submit.');
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <Loader2 className="h-10 w-10 animate-spin text-brand-primary" />
            </div>
        );
    }

    if (connectionStatus && connectionStatus.status === 'accepted') {
        return (
            <div className="max-w-2xl mx-auto text-center space-y-8 py-12">
                <div className="w-24 h-24 bg-green-100 rounded-[32px] flex items-center justify-center mx-auto">
                    <CheckCircle className="h-12 w-12 text-green-600" />
                </div>
                <div className="space-y-4">
                    <h1 className="text-4xl font-black text-slate-900 tracking-tight uppercase">Connection Accepted!</h1>
                    <p className="text-slate-500 font-medium text-lg max-w-md mx-auto">
                        Your request has been approved by <span className="text-slate-900 font-bold">{connectionStatus.supervisorEmail}</span>. 
                        Redirecting to your diary...
                    </p>
                </div>
                <Card className="rounded-[32px] border-green-100 shadow-sm overflow-hidden text-left max-w-md mx-auto">
                    <CardHeader className="bg-green-50/50 p-6 border-b border-green-100">
                        <CardTitle className="text-sm font-black uppercase tracking-widest text-green-600">Connection Details</CardTitle>
                    </CardHeader>
                    <CardContent className="p-6 space-y-4">
                        <div className="flex justify-between items-center">
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Supervisor</span>
                            <span className="text-sm font-bold text-slate-700">{connectionStatus.supervisorEmail}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Status</span>
                            <span className="text-sm font-bold text-green-600">Accepted</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Date Accepted</span>
                            <span className="text-sm font-bold text-slate-700">{new Date().toLocaleDateString()}</span>
                        </div>
                    </CardContent>
                </Card>
                <div className="flex items-center justify-center">
                    <Button 
                        onClick={() => navigate('/daily-diary-entry')} 
                        className="rounded-2xl px-8 bg-green-600 hover:bg-green-700 text-white"
                    >
                        Go to Diary Now
                    </Button>
                </div>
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
                <div className="flex items-center justify-center gap-6">
                    <Button variant="outline" className="rounded-2xl px-8" onClick={() => setShowUpdateDialog(true)}>
                        Update
                    </Button>
                    <Button variant="destructive" className="rounded-2xl px-8 bg-red-500 hover:bg-red-600 text-white" onClick={() => setShowDeleteDialog(true)}>
                        Delete
                    </Button>
                </div>
                <Dialog open={showUpdateDialog} onOpenChange={setShowUpdateDialog}>
                    <DialogContent className="rounded-2xl">
                        <DialogHeader>
                            <DialogTitle className="text-xl font-bold">Update Connection Request</DialogTitle>
                            <DialogDescription className="text-slate-600">
                                Do you want to update your connection request? The form will be populated with your existing data.
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter className="gap-3">
                            <Button variant="outline" onClick={() => setShowUpdateDialog(false)} disabled={updating}>
                                Cancel
                            </Button>
                            <Button onClick={handleUpdate} disabled={updating} className="bg-blue-500 hover:bg-blue-600">
                                {updating ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                                Yes, Update Request
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
                <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
                    <DialogContent className="rounded-2xl">
                        <DialogHeader>
                            <DialogTitle className="text-xl font-bold">Delete Connection Request</DialogTitle>
                            <DialogDescription className="text-slate-600">
                                Are you sure you want to delete this connection request? This action cannot be undone.
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter className="gap-3">
                            <Button variant="outline" onClick={() => setShowDeleteDialog(false)} disabled={deleting}>
                                Cancel
                            </Button>
                            <Button variant="destructive" onClick={handleDelete} disabled={deleting} className="bg-red-500 hover:bg-red-600">
                                {deleting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Trash2 className="h-4 w-4 mr-2" />}
                                Delete Request
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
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
            {connectionStatus && connectionStatus.status === 'declined' && (
                <Card className="rounded-[32px] border-red-200 bg-red-50/70 shadow-sm">
                    <CardHeader className="p-6">
                        <div className="flex items-start gap-4">
                            <div className="w-14 h-14 bg-red-100 rounded-2xl flex items-center justify-center flex-shrink-0">
                                <XCircle className="h-7 w-7 text-red-600" />
                            </div>
                            <div className="space-y-1">
                                <CardTitle className="text-xl font-black text-slate-900 uppercase tracking-tight">
                                    Connection Request Rejected
                                </CardTitle>
                                <CardDescription className="text-slate-600">
                                    Your request was rejected by <span className="font-bold text-slate-900">{connectionStatus.supervisorEmail}</span>.
                                </CardDescription>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="p-6 pt-0 space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="bg-white/70 border border-red-100 rounded-2xl p-4">
                                <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Your Name</p>
                                <p className="text-sm font-bold text-slate-800 mt-1">{connectionStatus.name || user?.name || '-'}</p>
                            </div>
                            <div className="bg-white/70 border border-red-100 rounded-2xl p-4">
                                <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Student ID</p>
                                <p className="text-sm font-bold text-slate-800 mt-1">{connectionStatus.idNumber || '-'}</p>
                            </div>
                            <div className="bg-white/70 border border-red-100 rounded-2xl p-4">
                                <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Department</p>
                                <p className="text-sm font-bold text-slate-800 mt-1">{connectionStatus.department || '-'}</p>
                            </div>
                            <div className="bg-white/70 border border-red-100 rounded-2xl p-4">
                                <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Supervisor Email</p>
                                <p className="text-sm font-bold text-slate-800 mt-1">{connectionStatus.supervisorEmail || '-'}</p>
                            </div>
                        </div>

                        <div className="bg-white/70 border border-red-100 rounded-2xl p-4">
                            <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Your Message</p>
                            <p className="text-sm text-slate-700 mt-2 whitespace-pre-wrap">{connectionStatus.message || 'No message provided'}</p>
                        </div>

                        <div className="bg-white/70 border border-red-100 rounded-2xl p-4">
                            <p className="text-[11px] font-black text-red-700 uppercase tracking-widest">Rejection Reason</p>
                            <p className="text-sm text-slate-700 mt-2 whitespace-pre-wrap">
                                {connectionStatus.declineReason ? `\"${connectionStatus.declineReason}\"` : 'No reason provided'}
                            </p>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-end">
                            <Button variant="outline" className="rounded-2xl" onClick={() => setShowDeleteDialog(true)}>
                                Delete Old Request
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            )}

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
            <Card className="rounded-[40px] border-slate-100 shadow-2xl shadow-slate-300/60 overflow-hidden bg-white/50 backdrop-blur-xl">
                <CardContent className="p-10">
                    <form onSubmit={handleSubmit} className="space-y-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-3">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2 px-1">
                                    <User className="h-3 w-3" /> Full Identity Name
                                </Label>
                                <Input 
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                    className="rounded-2xl bg-slate-50 border-none h-14 focus:ring-4 focus:ring-brand-primary/10 font-bold"
                                    placeholder="Enter your full name"
                                    maxLength={50}
                                />
                                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                            </div>
                            <div className="space-y-3">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2 px-1">
                                    <IdCard className="h-3 w-3" /> Student ID / Reference
                                </Label>
                                <Input 
                                    name="idNumber"
                                    value={formData.idNumber}
                                    onChange={handleChange}
                                    required
                                    className="rounded-2xl bg-slate-50 border-none h-14 focus:ring-4 focus:ring-brand-primary/10 font-bold"
                                    placeholder="e.g. 2023-CS-001"
                                    maxLength={15}
                                />
                                {errors.idNumber && <p className="text-red-500 text-xs mt-1">{errors.idNumber}</p>}
                            </div>
                            <div className="space-y-3">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2 px-1">
                                    <Building className="h-3 w-3" /> Technical Department
                                </Label>
                                <Input 
                                    name="department"
                                    value={formData.department}
                                    onChange={handleChange}
                                    required
                                    className="rounded-2xl bg-slate-50 border-none h-14 focus:ring-4 focus:ring-brand-primary/10 font-bold"
                                    placeholder="e.g. Software Engineering"
                                    maxLength={20}
                                />
                                {errors.department && <p className="text-red-500 text-xs mt-1">{errors.department}</p>}
                            </div>
                            <div className="space-y-3">
                                <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2 px-1">
                                    <Mail className="h-3 w-3" /> Supervisor Destination Email
                                </Label>
                                <Input 
                                    name="supervisorEmail"
                                    type="email"
                                    value={formData.supervisorEmail}
                                    onChange={handleChange}
                                    required
                                    className="rounded-2xl bg-slate-50 border-none h-14 focus:ring-4 focus:ring-brand-primary/10 font-bold"
                                    placeholder="supervisor@domain.com"
                                />
                                {errors.supervisorEmail && <p className="text-red-500 text-xs mt-1">{errors.supervisorEmail}</p>}
                            </div>
                        </div>

                        <div className="space-y-3">
                            <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2 px-1">
                                <MessageSquare className="h-3 w-3" /> Opening Connection Message (Optional)
                            </Label>
                            <Textarea 
                                name="message"
                                value={formData.message}
                                onChange={handleChange}
                                rows={4}
                                className="rounded-[24px] bg-slate-50 border-none p-5 focus:ring-4 focus:ring-brand-primary/10 font-medium resize-none"
                                placeholder="Introduce yourself to your supervisor..."
                                maxLength={150}
                            />
                            <div className="text-xs text-slate-500 text-right">
                                {formData.message.length}/150 characters
                            </div>
                        </div>

                        <div className="pt-6">
                            <Button 
                                type="submit" 
                                disabled={submitting}
                                className="w-full bg-teal-500 hover:bg-teal-600 text-white rounded-2xl h-16 text-lg font-black uppercase tracking-widest shadow-lg shadow-teal-500/20 transition-all active:scale-95 flex items-center justify-center gap-3"
                            >
                                {submitting ? <Loader2 className="h-6 w-6 animate-spin" /> : <Send className="h-6 w-6" />}
                                {isUpdateMode ? 'Update Connection' : 'Initiate Connection'}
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

            <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
                <DialogContent className="rounded-2xl">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-bold">Delete Connection Request</DialogTitle>
                        <DialogDescription className="text-slate-600">
                            Do you want to delete this connection request? This action cannot be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="gap-3">
                        <Button variant="outline" onClick={() => setShowDeleteDialog(false)} disabled={deleting}>
                            Cancel
                        </Button>
                        <Button variant="destructive" onClick={handleDelete} disabled={deleting} className="bg-red-500 hover:bg-red-600">
                            {deleting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Trash2 className="h-4 w-4 mr-2" />}
                            Delete Request
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
