import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAdminAnalytics } from '../../api/analyticsService';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import {
  Briefcase, Users, Settings, Calendar,
  ArrowRight, TrendingUp, Percent, UserCheck,
} from 'lucide-react';
import { StatCard, STATUS_COLORS, PIE_FALLBACK } from './shared';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAdminAnalytics()
      .then(data => setAnalytics(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const quickLinks = [
    { name: 'Service Jobs', icon: Briefcase, path: '/jobs',        color: 'text-amber-600', bg: 'bg-amber-50',    border: 'hover:border-amber-200' },
    { name: 'Calendar',     icon: Calendar,  path: '/calendar',    color: 'text-primary',   bg: 'bg-primary/10',  border: 'hover:border-primary/20' },
    { name: 'Technicians',  icon: Users,     path: '/technicians', color: 'text-blue-600',  bg: 'bg-blue-50',     border: 'hover:border-blue-200' },
    { name: 'Categories',   icon: Settings,  path: '/categories',  color: 'text-slate-600', bg: 'bg-slate-100',   border: 'hover:border-slate-300' },
  ];

  return (
    <div className="space-y-8 animate-slide-up">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Admin Dashboard</h1>
        <p className="text-sm font-medium text-slate-500">Operations overview &amp; analytics</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <div key={i} className="card p-5 h-24 animate-pulse bg-slate-100" />)}
        </div>
      ) : analytics && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard icon={Briefcase} label="Total Jobs"      value={analytics.totals.jobs}                      color="bg-amber-50 text-amber-600" />
          <StatCard icon={UserCheck} label="Technicians"     value={analytics.totals.technicians}               color="bg-blue-50 text-blue-600" />
          <StatCard icon={Users}     label="Clients"         value={analytics.totals.clients}                   color="bg-violet-50 text-violet-600" />
          <StatCard icon={Percent}   label="Completion Rate" value={`${analytics.totals.completionRate}%`}      color="bg-emerald-50 text-emerald-600" />
        </div>
      )}

      {!loading && analytics && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="card p-5 lg:col-span-2">
            <p className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">
              <TrendingUp size={16} className="text-primary" /> Jobs Over Last 6 Months
            </p>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={analytics.monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }} />
                <Line type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={2.5} dot={{ r: 4, fill: '#6366f1' }} name="Jobs" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="card p-5">
            <p className="text-sm font-bold text-slate-700 mb-4">Job Status Breakdown</p>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={analytics.statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80}
                  label={({ name, percent }) => percent > 0 ? `${name} ${(percent * 100).toFixed(0)}%` : ''} labelLine={false}>
                  {analytics.statusData.map((entry, i) => (
                    <Cell key={i} fill={STATUS_COLORS[entry.name] || PIE_FALLBACK[i % PIE_FALLBACK.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {!loading && analytics && analytics.categoryData.length > 0 && (
        <div className="card p-5">
          <p className="text-sm font-bold text-slate-700 mb-4">Jobs by Category</p>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={analytics.categoryData} barSize={32}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }} />
              <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} name="Jobs" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      <div>
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Quick Navigation</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {quickLinks.map((link, i) => (
            <button key={i} onClick={() => navigate(link.path)}
              className={`card p-4 group ${link.border} transition-all cursor-pointer text-left hover:shadow-md`}>
              <div className={`w-10 h-10 ${link.bg} ${link.color} rounded-xl flex items-center justify-center mb-3 transition-transform group-hover:scale-105`}>
                <link.icon size={20} strokeWidth={1.5} />
              </div>
              <p className="text-sm font-bold text-slate-800">{link.name}</p>
              <ArrowRight size={14} className="text-slate-300 group-hover:text-primary group-hover:translate-x-1 transition-all mt-1" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
