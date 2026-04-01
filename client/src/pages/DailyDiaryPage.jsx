import { Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { BookOpen, Send, CalendarDays, Lock, Unlock } from 'lucide-react';
import { getMyConnectionStatus } from '../services/api';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';

/**
 * Daily diary & intern submissions — aligns with demo flow after Connect Supervisor.
 * Extend this page with real diary CRUD when backend endpoints are ready.
 */
export default function DailyDiaryPage() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [connectionStatus, setConnectionStatus] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isUnlocked, setIsUnlocked] = useState(false);

    useEffect(() => {
        console.log('DailyDiaryPage - Current authenticated user:', user?.email);
        console.log('DailyDiaryPage - User ID:', user?._id);
        fetchConnectionStatus();
    }, []);

    const fetchConnectionStatus = async () => {
        try {
            console.log('DailyDiaryPage - Fetching connection status for user:', user?.email);
            const { data } = await getMyConnectionStatus();
            console.log('DailyDiaryPage - Connection data received:', data);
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
        }
    };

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
                                ? `Supervisor ${connectionStatus?.supervisorEmail} has approved your connection. You can now add diary entries and submissions.`
                                : 'Complete supervisor connection to unlock diary features.'
                            }
                        </p>
                    </div>
                </div>
            </div>

            <div>
                <h1 className="text-3xl font-bold text-[#1F2A37] tracking-tight">Daily diary & submissions</h1>
                <p className="text-[#5B667A] mt-2 max-w-2xl">
                    Log daily tasks, weekly progress, and formal submissions for your supervisor. Complete{' '}
                    <Link to="/connect-supervisor" className="text-[#18C08F] font-semibold hover:underline">
                        supervisor connection
                    </Link>{' '}
                    first if your diary feed is locked.
                </p>
            </div>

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
                            Use this area in your demo to describe how interns capture what they did each day.
                        </p>
                        <Button 
                            className={`w-full ${isUnlocked ? 'bg-teal-600 hover:bg-teal-700 text-white' : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}
                            variant={isUnlocked ? 'default' : 'outline'}
                            disabled={!isUnlocked}
                            onClick={isUnlocked ? () => navigate('/daily-diary-entry') : handleLockedClick}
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
                            Map weekly reports and file uploads here when integrated with your API.
                        </p>
                        <Button 
                            className={`w-full ${isUnlocked ? 'bg-sky-600 hover:bg-sky-700 text-white' : 'bg-gray-100 text-gray-400 cursor-not-allowed'}`}
                            variant={isUnlocked ? 'default' : 'outline'}
                            disabled={!isUnlocked}
                            onClick={isUnlocked ? () => navigate('/daily-diary-entry') : handleLockedClick}
                        >
                            {isUnlocked ? (
                                <>
                                    <Unlock className="h-4 w-4 mr-2" />
                                    New submission
                                </>
                            ) : (
                                <>
                                    <Lock className="h-4 w-4 mr-2" />
                                    New submission (locked)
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
                            Supervisors can review this timeline once connection is approved.
                        </p>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
