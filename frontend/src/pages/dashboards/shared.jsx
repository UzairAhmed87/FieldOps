export const STATUS_COLORS = {
  pending: '#f59e0b',
  assigned: '#3b82f6',
  'in-progress': '#8b5cf6',
  completed: '#10b981',
  cancelled: '#ef4444',
};

export const PIE_FALLBACK = ['#6366f1', '#f59e0b', '#10b981', '#3b82f6', '#ef4444'];

export const StatCard = ({ icon: Icon, label, value, sub, color }) => (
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
