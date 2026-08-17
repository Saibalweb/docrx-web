import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { 
  PlusCircle, 
  UserPlus, 
  Search, 
  Calendar, 
  ChevronRight, 
  FileText, 
  Clock, 
  BookOpen, 
  TrendingUp, 
  Star,
  Activity,
  Bell
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useAppSelector } from '@/store/hooks';

export default function Home() {
  const [searchQuery, setSearchQuery] = useState('');
  const userInfo = useAppSelector((state) => state.auth.userInfo);
  const doctorName = userInfo?.name || 'Doctor';

  const scheduleItems = [
    {
      time: '09:00 AM',
      initials: 'AW',
      name: 'Aditi Williams',
      reason: 'Chronic Hypertension Follow-up',
      status: 'Arrived',
      statusVariant: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
    },
    {
      time: '09:45 AM',
      initials: 'RM',
      name: 'Rahul Malhotra',
      reason: 'Post-Op Cardiology Check',
      status: 'Waitlist',
      statusVariant: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
    },
    {
      time: '10:30 AM',
      initials: 'SJ',
      name: 'Sana Jain',
      reason: 'New Consultation (Chest Pain)',
      status: 'Upcoming',
      statusVariant: 'bg-secondary text-secondary-foreground',
    },
  ];

  const recentActivities = [
    {
      title: 'Prescription Sent to Pharmacy',
      subtitle: 'Patient: Michael Ross • 12 mins ago',
      color: 'bg-blue-500 ring-blue-100',
    },
    {
      title: 'Lab Results Received',
      subtitle: 'Patient: Sarah Connor • 1 hour ago',
      color: 'bg-cyan-500 ring-cyan-100',
    },
    {
      title: 'Patient Profile Updated',
      subtitle: 'Staff: Nurse Janet • 3 hours ago',
      color: 'bg-gray-400 ring-gray-100',
    },
  ];

  return (
    <div className="space-y-8 max-w-[1400px] mx-auto pb-10">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700 p-6 md:p-8 text-white shadow-xl">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-white border-white/30 bg-white/10 backdrop-blur-md">
                Physician Dashboard
              </Badge>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Welcome back, Dr. {doctorName}</h1>
            <p className="text-blue-100 text-sm md:text-base">
              You have <span className="font-bold text-white">12 Appointments</span> and <span className="font-bold text-white">4 Pending Reviews</span> for today.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-white/10 backdrop-blur-md px-4 py-3 rounded-xl border border-white/20 text-center min-w-[100px]">
              <span className="block text-xs uppercase tracking-wider text-blue-200 font-medium">Efficiency</span>
              <span className="text-xl md:text-2xl font-black">94%</span>
            </div>
            <div className="bg-white/10 backdrop-blur-md px-4 py-3 rounded-xl border border-white/20 text-center min-w-[100px]">
              <span className="block text-xs uppercase tracking-wider text-blue-200 font-medium">Patient Load</span>
              <span className="text-xl md:text-2xl font-black">Normal</span>
            </div>
          </div>
        </div>

        {/* Decorative background glow */}
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-white/10 rounded-full blur-3xl pointer-events-none" />
      </div>

      {/* Quick Actions Grid */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold tracking-tight text-foreground">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Action 1 */}
          <NavLink to="/create" className="group">
            <Card className="hover:border-primary transition-all duration-200 hover:shadow-md cursor-pointer group-hover:-translate-y-0.5">
              <CardContent className="p-6 flex items-start gap-4">
                <div className="bg-blue-50 dark:bg-blue-950/50 p-3 rounded-xl text-blue-600 dark:text-blue-400 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                  <PlusCircle className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg text-foreground mb-1 group-hover:text-primary transition-colors">New Prescription</h3>
                  <p className="text-sm text-muted-foreground">Draft and send a digital prescription instantly.</p>
                </div>
              </CardContent>
            </Card>
          </NavLink>

          {/* Action 2 */}
          <Card className="hover:border-primary transition-all duration-200 hover:shadow-md cursor-pointer group hover:-translate-y-0.5">
            <CardContent className="p-6 flex items-start gap-4">
              <div className="bg-teal-50 dark:bg-teal-950/50 p-3 rounded-xl text-teal-600 dark:text-teal-400 group-hover:bg-teal-600 group-hover:text-white transition-colors">
                <UserPlus className="w-8 h-8" />
              </div>
              <div>
                <h3 className="font-semibold text-lg text-foreground mb-1 group-hover:text-primary transition-colors">Add Patient</h3>
                <p className="text-sm text-muted-foreground">Register a new patient into the DocRx database.</p>
              </div>
            </CardContent>
          </Card>

          {/* Action 3: Quick Search */}
          <Card className="flex flex-col justify-center">
            <CardContent className="p-6">
              <div className="relative flex items-center">
                <Search className="absolute left-3 w-4 h-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Quick Patient Search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 pr-14"
                />
                <kbd className="absolute right-3 text-[10px] font-mono font-medium text-muted-foreground bg-muted px-1.5 py-0.5 rounded border">
                  ⌘K
                </kbd>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Middle Section: Today's Schedule & Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Today's Schedule */}
        <Card className="lg:col-span-8">
          <CardHeader className="flex flex-row items-center justify-between border-b pb-4">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-primary" />
              <CardTitle className="text-xl">Today's Schedule</CardTitle>
            </div>
            <Button variant="ghost" size="sm" className="text-primary hover:text-primary/80 font-semibold">
              View Calendar
            </Button>
          </CardHeader>
          <CardContent className="p-0 divide-y">
            {scheduleItems.map((item, index) => (
              <div key={index} className="p-5 flex items-center justify-between hover:bg-muted/40 transition-colors">
                <div className="flex items-center gap-5">
                  <div className="text-center w-16">
                    <p className="text-base font-bold text-foreground">{item.time.split(' ')[0]}</p>
                    <p className="text-xs text-muted-foreground uppercase">{item.time.split(' ')[1]}</p>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300 flex items-center justify-center font-bold text-sm">
                    {item.initials}
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground">{item.name}</h4>
                    <p className="text-sm text-muted-foreground">{item.reason}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`px-3 py-1 text-xs font-semibold rounded-full ${item.statusVariant}`}>
                    {item.status}
                  </span>
                  <Button variant="ghost" size="icon" className="w-8 h-8 text-muted-foreground hover:text-primary">
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Practice Pulse & Knowledge Hub */}
        <div className="lg:col-span-4 space-y-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Activity className="w-5 h-5 text-primary" />
                Practice Pulse
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 font-medium">
                    <FileText className="w-4 h-4 text-blue-600" />
                    Sent Prescriptions
                  </span>
                  <span className="font-bold text-base">142</span>
                </div>
                <Progress value={75} className="h-2" />
                <p className="text-xs text-muted-foreground">+12% from last week</p>
              </div>

              <div className="space-y-1 pt-2 border-t">
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 font-medium">
                    <Clock className="w-4 h-4 text-amber-500" />
                    Pending Drafts
                  </span>
                  <span className="font-bold text-base text-destructive">4</span>
                </div>
                <p className="text-xs text-destructive font-medium">Requires immediate attention</p>
              </div>
            </CardContent>
          </Card>

          {/* Knowledge Hub Card */}
          <Card className="bg-slate-900 text-slate-50 border-slate-800 shadow-md relative overflow-hidden group cursor-pointer">
            <CardContent className="p-6 space-y-3 relative z-10">
              <Badge variant="outline" className="text-slate-300 border-slate-700 uppercase tracking-widest text-[10px]">
                Knowledge Hub
              </Badge>
              <h4 className="text-lg font-bold">New Drug Interaction Alerts</h4>
              <p className="text-xs text-slate-400">
                Updated guidelines for Valsartan and Telmisartan associations.
              </p>
              <div className="pt-2 flex items-center gap-1.5 text-xs font-semibold text-blue-400 group-hover:text-blue-300 transition-colors">
                Read More <ChevronRight className="w-3.5 h-3.5" />
              </div>
            </CardContent>
            <BookOpen className="absolute -right-4 -bottom-4 w-28 h-28 text-slate-800/40 group-hover:scale-110 transition-transform duration-300 pointer-events-none" />
          </Card>
        </div>
      </div>

      {/* Bottom Section: Recent Activity & Practice Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Recent Activity */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-lg">Recent Activity</CardTitle>
            <Button variant="ghost" size="icon" className="w-8 h-8 text-muted-foreground">
              <Bell className="w-4 h-4" />
            </Button>
          </CardHeader>
          <CardContent className="p-6">
            <ul className="space-y-5">
              {recentActivities.map((act, idx) => (
                <li key={idx} className="flex items-start gap-4">
                  <div className={`mt-1.5 w-2.5 h-2.5 rounded-full ${act.color} ring-4`} />
                  <div>
                    <p className="text-sm font-semibold text-foreground">{act.title}</p>
                    <p className="text-xs text-muted-foreground">{act.subtitle}</p>
                  </div>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Practice Overview Card */}
        <Card className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white min-h-[220px] flex flex-col justify-end p-6 border-slate-800">
          <div className="relative z-10 space-y-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-blue-400" />
              <h4 className="text-xl font-bold">Practice Overview</h4>
            </div>
            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="bg-white/5 backdrop-blur-sm p-3 rounded-xl border border-white/10">
                <p className="text-xs text-blue-300 uppercase tracking-wider font-semibold">Growth</p>
                <p className="text-2xl font-black text-white">+18.5%</p>
              </div>
              <div className="bg-white/5 backdrop-blur-sm p-3 rounded-xl border border-white/10">
                <p className="text-xs text-blue-300 uppercase tracking-wider font-semibold flex items-center gap-1">
                  Satisfaction <Star className="w-3 h-3 text-amber-400 fill-amber-400 inline" />
                </p>
                <p className="text-2xl font-black text-white">4.9/5</p>
              </div>
            </div>
          </div>
          {/* Decorative background shape */}
          <div className="absolute top-0 right-0 w-48 h-48 bg-blue-500/10 rounded-full blur-2xl pointer-events-none" />
        </Card>
      </div>
    </div>
  );
}

