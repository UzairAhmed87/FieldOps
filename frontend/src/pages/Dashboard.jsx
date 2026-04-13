import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import {
  Briefcase, Users, Settings, Calendar,
  ArrowRight, MapPin, CheckCircle2, Plus,
  LayoutDashboard, TrendingUp, Percent, UserCheck
} from 'lucide-react';

// ─── Status colours ─────────────────────────────────────────────
const STATUS_COLORS = {
  pending: '#f59e0b',
  assigned: '#3b82f6',
  'in-progress': '#8b5cf6',
  completed: '#10b981',
  cancelled: '#ef4444',
};
const PIE_FALLBACK = ['#6366f1', '#f59e0b', '#10b981', '#3b82f6', '#ef4444'];

// ─── Stat Card ───────────────────────────────────────────────────
const StatCard = ({ icon: Icon, label, value, sub, color }) => (
  <div className="card p-5 flex items-center gap-4">
    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
      <Icon size={22} strokeWidth={1.5} />
    </div>
    <div>
      <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{label}</p>
      <p className="text-2xl font-bold text-slate-900 leading-tight">{value}</p>
      {sub && <p className="text-xs text-slate-500">{sub}</p>}
    </div>
  </div>
);

// ─── Admin Dashboard ─────────────────────────────────────────────
const AdminDashboard = () => {
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/api/analytics')
      .then(r => setAnalytics(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const quickLinks = [
    { name: 'Service Jobs', icon: Briefcase, path: '/jobs', color: 'text-amber-600', bg: 'bg-amber-50', border: 'hover:border-amber-200' },
    { name: 'Calendar', icon: Calendar, path: '/calendar', color: 'text-primary', bg: 'bg-primary/10', border: 'hover:border-primary/20' },
    { name: 'Technicians', icon: Users, path: '/technicians', color: 'text-blue-600', bg: 'bg-blue-50', border: 'hover:border-blue-200' },
    { name: 'Categories', icon: Settings, path: '/categories', color: 'text-slate-600', bg: 'bg-slate-100', border: 'hover:border-slate-300' },
  ];

  return (
    <div className="space-y-8 animate-slide-up">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Admin Dashboard</h1>
        <p className="text-sm font-medium text-slate-500">Operations overview &amp; analytics</p>
      </div>

      {/* KPI Cards */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="card p-5 h-24 animate-pulse bg-slate-100" />
          ))}
        </div>
      ) : analytics && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard icon={Briefcase} label="Total Jobs" value={analytics.totals.jobs} color="bg-amber-50 text-amber-600" />
          <StatCard icon={UserCheck} label="Technicians" value={analytics.totals.technicians} color="bg-blue-50 text-blue-600" />
          <StatCard icon={Users} label="Clients" value={analytics.totals.clients} color="bg-violet-50 text-violet-600" />
          <StatCard icon={Percent} label="Completion Rate" value={`${analytics.totals.completionRate}%`} color="bg-emerald-50 text-emerald-600" />
        </div>
      )}

      {/* Charts Row */}
      {!loading && analytics && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Monthly trend */}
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

          {/* Status pie */}
          <div className="card p-5">
            <p className="text-sm font-bold text-slate-700 mb-4">Job Status Breakdown</p>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={analytics.statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({ name, percent }) => percent > 0 ? `${name} ${(percent * 100).toFixed(0)}%` : ''} labelLine={false}>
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

      {/* Category bar chart */}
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

      {/* Quick nav */}
      <div>
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Quick Navigation</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {quickLinks.map((link, i) => (
            <button
              key={i}
              onClick={() => navigate(link.path)}
              className={`card p-4 group ${link.border} transition-all cursor-pointer text-left hover:shadow-md`}
            >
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

// ─── Technician Dashboard ─────────────────────────────────────
const TechnicianDashboard = () => {
  const navigate = useNavigate();
  const quickLinks = [
    { name: 'My Tasks', icon: LayoutDashboard, path: '/tasks', color: 'text-primary', bg: 'bg-primary/10', border: 'hover:border-primary/20' },
    { name: 'Map View', icon: MapPin, path: '/map', color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'hover:border-emerald-200' },
    { name: 'History', icon: CheckCircle2, path: '/history', color: 'text-slate-600', bg: 'bg-slate-100', border: 'hover:border-slate-300' },
  ];
  return (
    <div className="space-y-8 animate-slide-up">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Dashboard</h1>
        <p className="text-sm font-medium text-slate-500">Your field service command center</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {quickLinks.map((link, i) => (
          <button key={i} onClick={() => navigate(link.path)} className={`card p-6 group ${link.border} transition-all cursor-pointer text-left hover:shadow-md`}>
            <div className={`w-12 h-12 ${link.bg} ${link.color} rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-105`}>
              <link.icon size={24} strokeWidth={1.5} />
            </div>
            <h3 className="text-lg font-bold text-slate-900 tracking-tight mb-1">{link.name}</h3>
            <ArrowRight size={16} className="text-slate-300 group-hover:text-primary group-hover:translate-x-1 transition-all mt-3" />
          </button>
        ))}
      </div>
    </div>
  );
};

// ─── Client Dashboard ─────────────────────────────────────────
const ClientDashboard = () => {
  const navigate = useNavigate();
  const quickLinks = [
    { name: 'My Requests', icon: LayoutDashboard, path: '/my-requests', color: 'text-primary', bg: 'bg-primary/10', border: 'hover:border-primary/20' },
    { name: 'New Request', icon: Plus, path: '/new-request', color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'hover:border-emerald-200' },
  ];
  return (
    <div className="space-y-8 animate-slide-up">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Dashboard</h1>
        <p className="text-sm font-medium text-slate-500">Manage your service requests</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {quickLinks.map((link, i) => (
          <button key={i} onClick={() => navigate(link.path)} className={`card p-6 group ${link.border} transition-all cursor-pointer text-left hover:shadow-md`}>
            <div className="flex items-start justify-between mb-4">
              <div className={`w-12 h-12 ${link.bg} ${link.color} rounded-xl flex items-center justify-center transition-transform group-hover:scale-105`}>
                <link.icon size={24} strokeWidth={1.5} />
              </div>
              <ArrowRight size={18} className="text-slate-300 group-hover:text-primary group-hover:translate-x-1 transition-all" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 tracking-tight mb-1">{link.name}</h3>
          </button>
        ))}
      </div>
    </div>
  );
};

// ─── Main Dashboard ───────────────────────────────────────────
const Dashboard = () => {
  const { user } = useAuth();
  const renderDashboard = () => {
    switch (user?.role) {
      case 'admin': return <AdminDashboard />;
      case 'technician': return <TechnicianDashboard />;
      case 'client': return <ClientDashboard />;
      default: return <div>Access Denied</div>;
    }
  };
  return <div className="animate-in fade-in duration-500">{renderDashboard()}</div>;
};

export default Dashboard;
