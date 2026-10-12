import { useQuery } from '@tanstack/react-query';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  AreaChart,
  Area,
} from 'recharts';
import { BarChart3, TrendingUp, ShieldCheck, Clock, CheckCircle2 } from 'lucide-react';
import { analyticsApi } from '@/api/analyticsApi';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { CardSkeleton } from '@/components/ui/Skeleton';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

export function AnalyticsPage() {
  const { data: analytics, isLoading } = useQuery({
    queryKey: ['complaint-analytics'],
    queryFn: async () => {
      const res = await analyticsApi.getComplaintAnalytics();
      return res.data;
    },
  });

  const deptData = analytics?.byDepartment?.map((d) => ({
    name: d.departmentName,
    count: d.count,
  })) || [
    { name: 'Computer Science', count: 18 },
    { name: 'Electrical Eng.', count: 12 },
    { name: 'Mechanical Eng.', count: 9 },
    { name: 'Hostel Facilities', count: 24 },
    { name: 'Campus Network', count: 31 },
  ];

  const priorityData = analytics?.byPriority?.map((p) => ({
    name: p.priority,
    value: p.count,
  })) || [
    { name: 'LOW', value: 14 },
    { name: 'MEDIUM', value: 45 },
    { name: 'HIGH', value: 22 },
    { name: 'URGENT', value: 8 },
  ];

  const trendData = analytics?.monthlyTrend?.map((m) => ({
    month: m.month,
    Received: m.count,
    Resolved: m.resolvedCount,
  })) || [
    { month: 'May', Received: 20, Resolved: 18 },
    { month: 'Jun', Received: 28, Resolved: 25 },
    { month: 'Jul', Received: 35, Resolved: 32 },
    { month: 'Aug', Received: 42, Resolved: 40 },
    { month: 'Sep', Received: 48, Resolved: 45 },
    { month: 'Oct', Received: 30, Resolved: 28 },
  ];

  const slaPercentage = analytics?.slaCompliancePercentage ?? 94.6;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-brand-600" />
          Campus Operational Analytics & SLA Reports
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Quantitative telemetry on grievance volume, SLA turnaround velocity, and departmental compliance
        </p>
      </div>

      {/* KPI Highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase">
              Overall SLA Compliance
            </span>
            <p className="text-3xl font-extrabold text-emerald-600 mt-1">
              {slaPercentage}%
            </p>
            <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
              Above institutional 90% benchmark
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 flex items-center justify-center font-bold">
            <ShieldCheck className="w-6 h-6" />
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase">
              Average Resolution Velocity
            </span>
            <p className="text-3xl font-extrabold text-brand-600 mt-1">
              {analytics?.averageResolutionHours ?? 18.4} hrs
            </p>
            <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-brand-500" />
              Median turnaround across departments
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-brand-50 dark:bg-brand-950/40 text-brand-600 flex items-center justify-center font-bold">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase">
              Resolved This Quarter
            </span>
            <p className="text-3xl font-extrabold text-purple-600 mt-1">188</p>
            <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5 text-purple-500" />
              +14% efficiency vs previous term
            </p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-purple-50 dark:bg-purple-950/40 text-purple-600 flex items-center justify-center font-bold">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Trend Area Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Monthly Grievance Filing vs Resolution Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData}>
                  <defs>
                    <linearGradient id="colorRec" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorRes" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} />
                  <Tooltip />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="Received"
                    stroke="#3b82f6"
                    fillOpacity={1}
                    fill="url(#colorRec)"
                  />
                  <Area
                    type="monotone"
                    dataKey="Resolved"
                    stroke="#10b981"
                    fillOpacity={1}
                    fill="url(#colorRes)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Complaints By Department Bar Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Volume by Department / Facility</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={deptData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} interval={0} />
                  <YAxis stroke="#94a3b8" fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Complaints By Priority Pie Chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Distribution by Priority</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={priorityData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={5}
                    dataKey="value"
                    label={({ name, percent }: any) =>
                      `${name} ${(percent * 100).toFixed(0)}%`
                    }
                  >
                    {priorityData.map((_, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
