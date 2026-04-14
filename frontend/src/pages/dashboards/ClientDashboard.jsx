import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getClientAnalytics } from '../../api/analyticsService';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import {
  Briefcase, CheckCircle2, Plus, ArrowRight,
  TrendingUp, Clock, PlayCircle, LayoutDashboard,
} from 'lucide-react';
import { StatCard, STATUS_COLORS, PIE_FALLBACK } from './shared';

const ClientDashboard = () => {
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getClientAnalytics()
      .then(data => setAnalytics(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const quickLinks = [
    { name: 'My Requests', icon: LayoutDashboard, path: '/my-requests', color: 'text-primary',     bg: 'bg-primary/10',  border: 'hover:border-primary/20' },
    { name: 'New Request', icon: Plus,            path: '/new-request', color: 'text-emerald-600', bg: 'bg-emerald-50',  border: 'hover:border-emerald-200' },
  ];

  return (
    <div className="space-y-8 animate-slide-up">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Dashboard</h1>
        <p className="text-sm font-medium text-slate-500">Manage your service requests</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <div key={i} className="card p-5 h-24 animate-pulse bg-slate-100" />)}
        </div>
      ) : analytics && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard icon={Briefcase}    label="Total Requests" value={analytics.totals.total}       color="bg-primary/10 text-primary" />
          <StatCard icon={Clock}        label="Pending"        value={analytics.totals.pending}     color="bg-amber-50 text-amber-600" />
          <StatCard icon={PlayCircle}   label="In Progress"    value={analytics.totals.inProgress}  color="bg-violet-50 text-violet-600" />
          <StatCard icon={CheckCircle2} label="Completed"      value={analytics.totals.completed}   color="bg-emerald-50 text-emerald-600" />
        </div>
      )}

      {!loading && analytics && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="card p-5 lg:col-span-2">
            <p className="text-sm font-bold text-slate-700 mb-4 flex items-center gap-2">
              <TrendingUp size={16} className="text-primary" /> Requests Over Last 6 Months
            </p>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={analytics.monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }} />
                <Line type="monotone" dataKey="count" stroke="#6366f1" strokeWidth={2.5} dot={{ r: 4, fill: '#6366f1' }} name="Requests" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="card p-5">
            <p className="text-sm font-bold text-slate-700 mb-4">Status Breakdown</p>
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={analytics.statusData.filter(d => d.value > 0)} dataKey="value" nameKey="name"
                  cx="50%" cy="50%" outerRadius={75}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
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
          <p className="text-sm font-bold text-slate-700 mb-4">Requests by Category</p>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={analytics.categoryData} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#94a3b8' }} />
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }} />
              <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} name="Requests" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      <div>
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Quick Navigation</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {quickLinks.map((link, i) => (
            <button key={i} onClick={() => navigate(link.path)}
              className={`card p-5 group ${link.border} transition-all cursor-pointer text-left hover:shadow-md`}>
              <div className="flex items-start justify-between mb-3">
                <div className={`w-10 h-10 ${link.bg} ${link.color} rounded-xl flex items-center justify-center transition-transform group-hover:scale-105`}>
                  <link.icon size={20} strokeWidth={1.5} />
                </div>
                <ArrowRight size={16} className="text-slate-300 group-hover:text-primary group-hover:translate-x-1 transition-all" />
              </div>
              <p className="text-sm font-bold text-slate-800">{link.name}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ClientDashboard;
