import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  BarChart3, LayoutDashboard, Briefcase, Users, 
  Settings, LogOut, ChevronRight, Shield, 
  MapPin, CheckCircle2, Plus, Calendar
} from 'lucide-react';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const links = {
    admin: [
      { name: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
      { name: 'Service Jobs', icon: Briefcase, path: '/jobs' },
      { name: 'Calendar', icon: Calendar, path: '/calendar' },
      { name: 'Technicians', icon: Users, path: '/technicians' },
      { name: 'Categories', icon: Settings, path: '/categories' },
    ],
    technician: [
      { name: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
      { name: 'My Tasks', icon: BarChart3, path: '/tasks' },
      { name: 'Map View', icon: MapPin, path: '/map' },
      { name: 'History', icon: CheckCircle2, path: '/history' },
    ],
    client: [
      { name: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
      { name: 'My Requests', icon: Briefcase, path: '/my-requests' },
      { name: 'New Request', icon: Plus, path: '/new-request' },
    ]
  };

  const activeLinks = links[user?.role] || [];

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <aside className="w-64 h-full bg-white border-r border-slate-200 flex flex-col transition-all">
      {/* Brand */}
      <div className="p-6 mb-2 flex items-center gap-3">
        <div className="w-9 h-9 bg-primary rounded-lg flex items-center justify-center shadow-lg shadow-primary/20">
          <Shield className="text-white" size={20} strokeWidth={1.5} />
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-900 tracking-tight">FieldOps</h2>
          <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">Enterprise</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 space-y-1">
        <div className="px-3 mb-2">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Main Menu</p>
        </div>
        {activeLinks.map(link => (
          <button
            key={link.name}
            onClick={() => navigate(link.path)}
            className={`w-full group flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-all ${
              isActive(link.path)
                ? 'bg-primary text-white shadow-md shadow-primary/10' 
                : 'text-slate-600 hover:bg-slate-50 hover:text-primary border border-transparent hover:border-slate-100'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <link.icon size={18} strokeWidth={isActive(link.path) ? 2 : 1.5} className={isActive(link.path) ? 'text-white' : 'text-slate-400 group-hover:text-primary transition-colors'} />
              {link.name}
            </div>
            {isActive(link.path) && <ChevronRight size={14} className="opacity-60" />}
          </button>
        ))}
      </nav>

      {/* Footer / User Profile */}
      <div className="p-4 border-t border-slate-100">
        <div className="flex items-center gap-3 px-2 py-3 rounded-lg hover:bg-slate-50 transition-colors group cursor-default">
          <div className="w-9 h-9 bg-slate-100 rounded-full flex items-center justify-center text-slate-500 border border-slate-200 shadow-sm overflow-hidden">
            {user?.avatar ? <img src={user.avatar} alt="" /> : <Users size={18} strokeWidth={1.5} />}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-slate-900 truncate tracking-tight">{user?.name}</p>
            <p className="text-[10px] text-slate-500 truncate capitalize font-medium">{user?.role}</p>
          </div>
        </div>
        
        <button 
          onClick={logout}
          className="w-full mt-2 flex items-center gap-2.5 px-3 py-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 text-[13px] font-medium transition-all"
        >
          <LogOut size={16} strokeWidth={1.5} /> 
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
