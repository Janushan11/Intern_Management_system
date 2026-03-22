import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { BookOpen, Send, CalendarDays } from 'lucide-react';

/**
 * Daily diary & intern submissions — aligns with demo flow after Connect Supervisor.
 * Extend this page with real diary CRUD when backend endpoints are ready.
 */
export default function DailyDiaryPage() {
    return (
        <div className="py-8 space-y-8">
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
                        <Button className="w-full" variant="outline" disabled>
                            Add diary entry (demo)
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
                        <Button className="w-full" variant="outline" disabled>
                            New submission (demo)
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
