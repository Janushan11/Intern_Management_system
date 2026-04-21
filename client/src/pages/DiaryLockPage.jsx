import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { BookOpen, Send, CalendarDays, Lock, Unlock, UserCheck, AlertCircle, Plus } from 'lucide-react';
import { getMyConnectionStatus } from '../services/api';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';

/**
 * Diary Lock Page - Shows locked/unlocked state based on supervisor connection
 * This page replaces the direct diary access and checks connection status
 */
export default function DiaryLockPage() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [connectionStatus, setConnectionStatus] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isUnlocked, setIsUnlocked] = useState(false);

    useEffect(() => {
        console.log('DiaryLockPage - Current authenticated user:', user?.email);
        console.log('DiaryLockPage - User ID:', user?._id);
        fetchConnectionStatus();
    }, [user]);

    const fetchConnectionStatus = async () => {
        try {
            console.log('DiaryLockPage - Fetching connection status for user:', user?.email);
            const { data } = await getMyConnectionStatus();
            console.log('DiaryLockPage - Connection data received:', data);
            setConnectionStatus(data);
            setIsUnlocked(data && data.status === 'accepted');
            console.log('Diary page - Connection status:', data?.status);
        } catch (error) {
            console.error('Failed to fetch connection status:', error);
            setIsUnlocked(false);
        } finally {
            setLoading(false);
        }
    };

    const handleLockedClick = () => {
        if (!isUnlocked) {
            toast.error('Please complete supervisor connection first to unlock this feature.');
            navigate('/connect-supervisor');
        }
    };

    const goToDailyDiary = () => {
        navigate('/daily-diary');
    };

    const goToSubmission = () => {
        // Navigate to the new submission report page
        navigate('/submission-report');
    };

    if (loading) {
        return (
            <div className="py-8 space-y-8">
                <div className="flex items-center justify-center min-h-[400px]">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="py-8 space-y-8">
            {/* Status Indicator */}
            <div className={`p-4 rounded-xl border ${isUnlocked ? 'bg-green-50 border-green-200' : 'bg-yellow-50 border-yellow-200'}`}>
                <div className="flex items-center gap-3">
                    {isUnlocked ? (
                        <Unlock className="h-5 w-5 text-green-600" />
                    ) : (
                        <Lock className="h-5 w-5 text-yellow-600" />
                    )}
                    <div>
                        <p className={`font-medium ${isUnlocked ? 'text-green-800' : 'text-yellow-800'}`}>
                            {isUnlocked ? 'Diary Unlocked' : 'Diary Locked'}
                        </p>
                        <p className={`text-sm ${isUnlocked ? 'text-green-600' : 'text-yellow-600'}`}>
                            {isUnlocked 
                                ? `Supervisor ${connectionStatus?.supervisorEmail || 'N/A'} has approved your connection. You can now add diary entries and submissions.` 
                                : 'Complete supervisor connection to unlock diary features.'
                            }
                        </p>
                    </div>
                </div>
            </div>

            <div>
                <h1 className="text-3xl font-bold text-[#1F2A37] tracking-tight">Diary & submissions</h1>
                <p className="text-[#5B667A] mt-2 max-w-2xl">
                    Log daily tasks, weekly progress, and formal submissions for your supervisor. Complete{' '}
                    <Link to="/connect-supervisor" className="text-[#18C08F] font-semibold hover:underline">
                        supervisor connection
                    </Link>{' '}
                    first if your diary feed is locked.
                </p>
            </div>

            {/* Connection Status Card */}
            {!isUnlocked && (
                <Card className="border-orange-200 bg-orange-50">
                    <CardHeader>
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-xl bg-orange-100 text-orange-600">
                                <UserCheck className="h-5 w-5" />
                            </div>
                            <div>
                                <CardTitle className="text-orange-800">Connect with Supervisor First</CardTitle>
                                <CardDescription className="text-orange-600">
                                    Your diary features will be unlocked once a supervisor approves your connection request.
                                </CardDescription>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            <div className="flex items-start gap-3">
                                <AlertCircle className="h-4 w-4 text-orange-500 mt-0.5" />
                                <div className="text-sm text-orange-700">
                                    <p className="font-medium">Steps to unlock:</p>
                                    <ol className="list-decimal list-inside mt-2 space-y-1">
                                        <li>Go to Connect Supervisor page</li>
                                        <li>Send a connection request to your supervisor</li>
                                        <li>Wait for supervisor approval</li>
                                        <li>Diary features will be automatically unlocked</li>
                                    </ol>
                                </div>
                            </div>
                            <Button 
                                onClick={() => navigate('/connect-supervisor')}
                                className="w-full bg-orange-600 hover:bg-orange-700 text-white"
                            >
                                <UserCheck className="h-4 w-4 mr-2" />
                                Connect with Supervisor
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            )}

            <div className="grid md:grid-cols-3 gap-6">
                <Card className="border-slate-100 shadow-sm">
                    <CardHeader className="flex flex-row items-center gap-3 pb-2">
                        <div className="p-2 rounded-xl bg-teal-50 text-teal-700">
                            <CalendarDays className="h-5 w-5" />
                        </div>
                        <div>
                            <CardTitle className="text-lg">Today&apos;s entry</CardTitle>
                            <CardDescription>Daily reflection & tasks</CardDescription>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground mb-4">
                            Use this area to capture what you did each day, challenges faced, and lessons learned.
                        </p>
                        <Button 
                            className={`w-full ${isUnlocked ? 'bg-teal-600 hover:bg-teal-700 text-white' : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}
                            variant={isUnlocked ? 'default' : 'outline'}
                            disabled={!isUnlocked}
                            onClick={isUnlocked ? () => navigate('/daily-diary') : handleLockedClick}
                        >
                            {isUnlocked ? (
                                <>
                                    <Unlock className="h-4 w-4 mr-2" />
                                    Add diary entry
                                </>
                            ) : (
                                <>
                                    <Lock className="h-4 w-4 mr-2" />
                                    Add diary entry (locked)
                                </>
                            )}
                        </Button>
                    </CardContent>
                </Card>

                <Card className="border-slate-100 shadow-sm">
                    <CardHeader className="flex flex-row items-center gap-3 pb-2">
                        <div className="p-2 rounded-xl bg-sky-50 text-sky-700">
                            <Send className="h-5 w-5" />
                        </div>
                        <div>
                            <CardTitle className="text-lg">Submissions</CardTitle>
                            <CardDescription>Reports & deliverables</CardDescription>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground mb-4">
                            Submit weekly reports, project deliverables, and other required documents.
                        </p>
                        <Button 
                            className={`w-full ${isUnlocked ? 'bg-sky-600 hover:bg-sky-700 text-white' : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}
                            variant={isUnlocked ? 'default' : 'outline'}
                            disabled={!isUnlocked}
                            onClick={isUnlocked ? () => navigate('/submission-report') : handleLockedClick}
                        >
                            {isUnlocked ? (
                                <>
                                    <Plus className="h-4 w-4 mr-2" />
                                    New Submission
                                </>
                            ) : (
                                <>
                                    <Lock className="h-4 w-4 mr-2" />
                                    New Submission (locked)
                                </>
                            )}
                        </Button>
                    </CardContent>
                </Card>

                <Card className="border-slate-100 shadow-sm">
                    <CardHeader className="flex flex-row items-center gap-3 pb-2">
                        <div className="p-2 rounded-xl bg-violet-50 text-violet-700">
                            <BookOpen className="h-5 w-5" />
                        </div>
                        <div>
                            <CardTitle className="text-lg">History</CardTitle>
                            <CardDescription>Past entries</CardDescription>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <p className="text-sm text-muted-foreground">
                            {isUnlocked 
                                ? "View your past diary entries and submission history."
                                : "Supervisors can review this timeline once connection is approved."
                            }
                        </p>
                        {isUnlocked && (
                            <Button 
                                variant="outline" 
                                className="w-full mt-4"
                                onClick={() => navigate('/daily-diary')}
                            >
                                <BookOpen className="h-4 w-4 mr-2" />
                                View History
                            </Button>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
