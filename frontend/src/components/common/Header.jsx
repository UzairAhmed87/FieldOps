import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  LogOut, User, Bell, CheckCircle2, 
  Search, AlertCircle, ChevronDown, 
  Settings, Menu, X, KeyRound
} from 'lucide-react';
import { getNotifications, markAsRead as markNotifRead, markAllRead as markAllNotifsRead } from '../../api/notificationService';

const Header = () => {
  const { user, logout } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [showNotifs, setShowNotifs] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      fetchNotifs();
      const interval = setInterval(fetchNotifs, 30000);
      return () => clearInterval(interval);
    }
  }, [user]);

  const fetchNotifs = async () => {
    try {
      const data = await getNotifications();
      setNotifications(data);
      setUnreadCount(data.filter(n => !n.read).length);
    } catch (err) {
      console.error('Failed to fetch notifications');
    }
  };

  const markAsRead = async (id) => {
    try {
      await markNotifRead(id);
      fetchNotifs();
    } catch (err) {
      console.error('Failed to mark as read');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllNotifsRead();
      fetchNotifs();
    } catch (err) {
      console.error('Failed to mark all as read');
    }
  };

  const handleNotifClick = (notif) => {
    if (!notif.read) markAsRead(notif._id);
    if (notif.link) {
      navigate(notif.link);
      setShowNotifs(false);
    }
  };

  return (
    <header className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-4 md:px-8 sticky top-0 z-40">
      <div className="flex-1 flex items-center">
        {/* Search Bar - Modern & Subtle */}
        <div className="relative w-full max-w-sm hidden md:block">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search size={14} strokeWidth={1.5} />
          </div>
          <input 
            type="text" 
            className="block w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-sm placeholder:text-slate-400 focus:ring-2 focus:ring-primary/10 focus:border-primary outline-none transition-all"
            placeholder="Search records, jobs, or people..."
          />
        </div>
      </div>

      <div className="flex items-center gap-1.5 md:gap-3">
        {/* Notification Bell */}
        <div className="relative">
          <button 
            onClick={() => setShowNotifs(!showNotifs)}
            className={`p-2 rounded-lg transition-all relative ${showNotifs ? 'bg-slate-100 text-primary' : 'text-slate-500 hover:bg-slate-50'}`}
          >
            <Bell size={18} strokeWidth={1.5} />
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2 w-2 h-2 bg-primary border border-white rounded-full"></span>
            )}
          </button>

          {showNotifs && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setShowNotifs(false)}></div>
              <div className="absolute right-0 mt-2 w-80 bg-white border border-slate-200 rounded-xl shadow-xl z-40 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="px-4 py-3 bg-slate-50/50 border-b border-slate-100 flex justify-between items-center font-bold text-slate-900 text-xs">
                  <span>Notifications</span>
                  {unreadCount > 0 && (
                    <button 
                      onClick={handleMarkAllRead}
                      className="text-[10px] text-primary hover:underline font-bold"
                    >
                      Mark all as read
                    </button>
                  )}
                </div>
                <div className="max-h-[32rem] overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="p-8 text-center text-slate-400 text-sm">No new alerts</div>
                  ) : (
                    notifications.map(n => (
                      <div 
                        key={n._id} 
                        onClick={() => handleNotifClick(n)}
                        className={`p-4 border-b border-slate-50 last:border-0 hover:bg-slate-50 transition-colors flex gap-3 cursor-pointer group ${!n.read ? 'bg-primary/[0.02]' : ''}`}
                      >
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${n.type === 'job_code' ? 'bg-primary/10 text-primary' : !n.read ? 'bg-primary/10 text-primary' : 'bg-slate-100 text-slate-400'}`}>
                          {n.type === 'job_code' ? <KeyRound size={16} strokeWidth={1.5} /> : <AlertCircle size={16} strokeWidth={1.5} />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`text-xs leading-snug tracking-tight ${!n.read ? 'font-bold text-slate-900' : 'text-slate-600 font-medium'}`}>{n.title}</p>
                          {n.type === 'job_code' ? (
                            (() => {
                              const match = n.message.match(/\b(\d{6})\b/);
                              return (
                                <div className="mt-1.5 space-y-1">
                                  <p className="text-[11px] text-slate-600 font-medium">{n.message.replace(/\b\d{6}\b/, '').trim().replace(/:\s*$/, '')}</p>
                                  {match && (
                                    <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-lg px-3 py-1.5">
                                      <span className="text-[10px] font-bold text-primary uppercase tracking-widest">Code</span>
                                      <span className="text-base font-bold tracking-[0.3em] text-primary">{match[1]}</span>
                                    </div>
                                  )}
                                </div>
                              );
                            })()
                          ) : (
                            <p className="text-[11px] text-slate-500 mt-0.5 truncate">{n.message}</p>
                          )}
                          <p className="text-[10px] text-slate-400 mt-1 font-medium">{new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                        </div>
                        {!n.read && (
                          <div className="w-1.5 h-1.5 bg-primary rounded-full mt-1.5 self-start"></div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          )}
        </div>
        
        <div className="h-5 w-px bg-slate-200 mx-1"></div>

        {/* User Card */}
        <div className="flex items-center gap-2 pl-1 select-none">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-bold text-slate-900 leading-none">{user?.name}</p>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1 opacity-80">{user?.role}</p>
          </div>
          <div className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center text-slate-500 border border-slate-200 shadow-sm relative overflow-hidden">
            {user?.avatar ? <img src={user.avatar} className="object-cover" alt="" /> : <User size={16} strokeWidth={1.5} />}
          </div>
          <button 
            onClick={logout}
            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
            title="Sign Out"
          >
            <LogOut size={16} strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
