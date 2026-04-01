import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Users, 
  BookOpen, 
  Calendar, 
  ArrowRight, 
  TrendingUp, 
  Clock, 
  CheckCircle,
  AlertCircle,
  Bell
} from 'lucide-react';
import { 
  getSupervisorDashboard
} from '../services/api';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import SupervisorOnboardingModal from '../components/supervisor/SupervisorOnboardingModal';
import { useAuth } from '../context/AuthContext';

export default function SupervisorDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [stats, setStats] = useState({
    connections: 0,
    diaries: 0,
    leaves: 0,
    todayDiaries: 0,
    totalActiveInterns: 0
  });
  const [loading, setLoading] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(false);

  useEffect(() => {
    if (user?.role === 'supervisor' && user?.isFirstLogin) {
        setShowOnboarding(true);
    }
  }, [user]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await getSupervisorDashboard();
        setStats({
          connections: data.summary.pendingConnectionsCount || 0,
          diaries: data.summary.pendingDiariesCount || 0,
          leaves: data.summary.pendingLeavesCount || 0,
          todayDiaries: data.summary.todayDiariesCount || 0,
          totalActiveInterns: data.summary.totalActiveInterns || 0
        });
      } catch (error) {
        console.error('Failed to fetch dashboard stats');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const metrics = [
    { 
      label: 'Pending Connections', 
      value: stats.connections, 
      icon: <Users className="h-6 w-6" />, 
      color: 'text-blue-600', 
      bg: 'bg-blue-50',
      path: '/supervisor/connections'
    },
    { 
      label: 'Diary Reviews', 
      value: stats.diaries, 
      icon: <BookOpen className="h-6 w-6" />, 
      color: 'text-teal-600', 
      bg: 'bg-teal-50',
      path: '/supervisor/diary-feed'
    },
    { 
      label: 'Leave Requests', 
      value: stats.leaves, 
      icon: <Calendar className="h-6 w-6" />, 
      color: 'text-purple-600', 
      bg: 'bg-purple-50',
      path: '/supervisor/leave-requests'
    },
  ];

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700 pb-12">
      {/* Welcome Banner */}
      <section className="relative rounded-[2.5rem] border border-slate-200 bg-white p-10 shadow-xl overflow-hidden group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-slate-50 rounded-full -mr-32 -mt-32 transition-transform duration-1000 group-hover:scale-110"></div>
        <div className="relative z-10">
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-teal-600 mb-4 bg-teal-50 inline-block px-4 py-2 rounded-xl border border-teal-100">
            Supervisor Executive
          </p>
          <h1 className="text-4xl lg:text-5xl font-black tracking-tight text-slate-900 uppercase italic">
            Monitor <span className="text-teal-500">Excellence.</span> <br />
            Guide <span className="text-slate-400 font-medium not-italic">the Next Generation.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg font-medium leading-relaxed text-slate-500">
            Your centralized command center for intern mentorship, performance auditing, and departmental coordination.
          </p>
        </div>
      </section>

      {/* Metrics Grid */}
      <section className="grid gap-6 md:grid-cols-3">
        {metrics.map((metric) => (
          <Card key={metric.label} className="group rounded-[2rem] border-slate-100 shadow-lg hover:shadow-2xl transition-all duration-500 bg-white overflow-hidden cursor-pointer" onClick={() => navigate(metric.path)}>
            <CardContent className="p-8">
              <div className="flex items-center justify-between mb-6">
                <div className={`p-4 rounded-2xl ${metric.bg} ${metric.color} transition-transform group-hover:rotate-12`}>
                   {metric.icon}
                </div>
                <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-slate-50 text-slate-400 group-hover:bg-slate-900 group-hover:text-white transition-all">
                   <ArrowRight className="h-5 w-5" />
                </div>
              </div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">{metric.label}</p>
              <div className="text-4xl font-black text-slate-900 flex items-baseline gap-2">
                 {loading ? '--' : metric.value < 10 ? `0${metric.value}` : metric.value}
                 <span className="text-xs font-bold text-slate-300 uppercase tracking-tighter">Queue</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </section>

      {/* Quick Links / Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
         <Card className="rounded-[2.5rem] border-slate-100 shadow-xl bg-white overflow-hidden">
            <CardHeader className="bg-slate-50/50 p-8 border-b border-slate-100">
               <CardTitle className="text-xl font-black uppercase tracking-tight flex items-center gap-3">
                  <TrendingUp className="h-6 w-6 text-teal-600" />
                  Operational Directives
               </CardTitle>
            </CardHeader>
            <CardContent className="p-10 space-y-6">
               <div className="flex gap-4 p-6 bg-slate-50 rounded-[2rem] border border-slate-100 hover:border-teal-200 transition-colors cursor-pointer" onClick={() => navigate('/supervisor/diary-feed')}>
                  <div className="h-12 w-12 bg-white rounded-xl shadow-sm flex items-center justify-center flex-shrink-0">
                     <CheckCircle className={`h-6 w-6 ${stats.diaries > 0 ? 'text-amber-500' : 'text-teal-500'}`} />
                  </div>
                  <div>
                     <h4 className="text-sm font-black uppercase text-slate-900">
                        {stats.diaries > 0 ? `${stats.diaries} Diaries Pending` : 'All Diaries Audited'}
                     </h4>
                     <p className="text-xs font-medium text-slate-500 mt-1">
                        {stats.diaries > 0 ? 'Urgent verification required for intern progress logs.' : 'Weekly technical audit successfully completed.'}
                     </p>
                  </div>
               </div>
               <div className="flex gap-4 p-6 bg-slate-50 rounded-[2rem] border border-slate-100 hover:border-purple-200 transition-colors cursor-pointer" onClick={() => navigate('/supervisor/leave-requests')}>
                  <div className="h-12 w-12 bg-white rounded-xl shadow-sm flex items-center justify-center flex-shrink-0">
                     <Clock className={`h-6 w-6 ${stats.leaves > 0 ? 'text-rose-500' : 'text-purple-500'}`} />
                  </div>
                  <div>
                     <h4 className="text-sm font-black uppercase text-slate-900">
                        {stats.leaves > 0 ? `${stats.leaves} Pending Leaves` : 'No Pending Absences'}
                     </h4>
                     <p className="text-xs font-medium text-slate-500 mt-1">
                        {stats.leaves > 0 ? 'Respond to absence requests to ensure team capacity.' : 'Intern attendance records are fully processed.'}
                     </p>
                  </div>
               </div>
            </CardContent>
         </Card>

         {/* System Notification - REAL DATA */}
         <div className="rounded-[2.5rem] border border-slate-800 shadow-2xl bg-slate-900 text-white overflow-hidden relative group p-10 flex flex-col justify-between min-h-[320px]">
            <div className="absolute top-0 right-0 w-64 h-64 bg-teal-500/10 rounded-full blur-3xl -mr-32 -mt-32 group-hover:scale-125 transition-transform duration-700"></div>
            
            <div className="relative z-10 space-y-8">
              <div className="flex items-center gap-4">
                 <div className="h-12 w-12 bg-teal-500/20 rounded-[1.25rem] flex items-center justify-center border border-teal-500/20">
                    <Bell className="h-6 w-6 text-teal-400" />
                 </div>
                 <h3 className="text-sm font-black uppercase italic tracking-[0.3em] text-teal-400">System Notification</h3>
              </div>

              <p className="text-2xl font-black tracking-tight leading-relaxed text-white">
                 Your intern squad has logged <span className="text-teal-400">{stats.todayDiaries} new diaries</span> today. Please maintain a <span className="text-teal-400 underline decoration-2 underline-offset-8 decoration-teal-500/40">24h audit cycle</span> for protocol.
              </p>
            </div>
            
            <div className="relative z-10 flex items-center gap-5 pt-8 border-t border-slate-800">
               <div className="flex -space-x-3">
                  {[...Array(Math.min(stats.totalActiveInterns, 3))].map((_, i) => (
                    <div key={i} className="h-12 w-12 rounded-full bg-slate-800 border-2 border-slate-900 flex items-center justify-center shadow-2xl group-hover:translate-x-1 transition-transform cursor-pointer">
                      <Users className="h-5 w-5 text-slate-400" />
                    </div>
                  ))}
                  {stats.totalActiveInterns > 3 && (
                    <div className="h-12 w-12 rounded-full bg-teal-500 border-2 border-slate-900 flex items-center justify-center text-[10px] font-black text-white shadow-2xl">
                       +{stats.totalActiveInterns - 3}
                    </div>
                  )}
               </div>
               <div className="space-y-1">
                  <span className="text-[11px] font-black uppercase tracking-widest text-slate-400 block">{stats.totalActiveInterns} ACTIVE INTERNS</span>
                  <p className="text-[9px] font-bold text-teal-500/80 uppercase tracking-tighter italic">Workflow protocol active</p>
               </div>
            </div>
         </div>
      </div>

      <SupervisorOnboardingModal 
         isOpen={showOnboarding} 
         onClose={() => setShowOnboarding(false)} 
      />
    </div>
  );
}
