import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Clock, MapPin, User } from 'lucide-react';
import StatusBadge from './StatusBadge';

const CalendarView = ({ jobs }) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  const daysInMonth = (month, year) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (month, year) => new Date(year, month, 1).getDay();

  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));

  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const totalDays = daysInMonth(month, year);
  const startDay = firstDayOfMonth(month, year);

  // Group jobs by date (YYYY-MM-DD)
  const jobsByDate = jobs.reduce((acc, job) => {
    if (!job.scheduledDate) return acc;
    const dateStr = new Date(job.scheduledDate).toISOString().split('T')[0];
    if (!acc[dateStr]) acc[dateStr] = [];
    acc[dateStr].push(job);
    return acc;
  }, {});

  const renderCells = () => {
    const cells = [];
    
    // Empty cells for first week
    for (let i = 0; i < startDay; i++) {
      cells.push(<div key={`empty-${i}`} className="min-h-[120px] bg-slate-50/50 border-r border-b border-slate-100"></div>);
    }

    // Day cells
    for (let d = 1; d <= totalDays; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const dayJobs = jobsByDate[dateStr] || [];
      const isToday = new Date().toISOString().split('T')[0] === dateStr;

      cells.push(
        <div key={d} className={`min-h-[120px] p-2 border-r border-b border-slate-100 transition-colors hover:bg-slate-50/30 ${isToday ? 'bg-primary/[0.02]' : 'bg-white'}`}>
          <div className="flex items-center justify-between mb-2">
            <span className={`text-xs font-bold ${isToday ? 'w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center' : 'text-slate-400'}`}>
              {d}
            </span>
            {dayJobs.length > 0 && (
              <span className="text-[10px] font-bold text-primary uppercase bg-primary/10 px-1.5 py-0.5 rounded-full">
                {dayJobs.length} {dayJobs.length === 1 ? 'Job' : 'Jobs'}
              </span>
            )}
          </div>
          <div className="space-y-1 max-h-[80px] overflow-y-auto custom-scrollbar">
            {dayJobs.map(job => (
              <div key={job._id} className="p-1.5 rounded bg-slate-50 border border-slate-100 hover:border-primary/30 transition-all cursor-pointer group">
                <p className="text-[10px] font-bold text-slate-700 truncate group-hover:text-primary">{job.title}</p>
                <div className="flex items-center gap-1 mt-1 text-[9px] text-slate-400 font-medium">
                   <Clock size={8} /> {job.scheduledTime}
                </div>
              </div>
            ))}
          </div>
        </div>
      );
    }

    return cells;
  };

  return (
    <div className="card p-0 overflow-hidden bg-white border border-slate-200 rounded-2xl shadow-xl shadow-slate-200/50 animate-slide-up">
      {/* Calendar Header */}
      <div className="px-8 py-6 border-b border-slate-100 bg-slate-50/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">{monthNames[month]} {year}</h2>
          <p className="text-xs font-medium text-slate-500 mt-1">Operational view for scheduled field services</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={prevMonth} className="p-2 hover:bg-white rounded-lg border border-slate-200 transition-all shadow-sm">
            <ChevronLeft size={18} className="text-slate-600" />
          </button>
          <button onClick={() => setCurrentDate(new Date())} className="px-4 py-2 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-600 transition-all shadow-sm">
            Today
          </button>
          <button onClick={nextMonth} className="p-2 hover:bg-white rounded-lg border border-slate-200 transition-all shadow-sm">
            <ChevronRight size={18} className="text-slate-600" />
          </button>
        </div>
      </div>

      {/* Weekdays */}
      <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50/30">
        {dayNames.map(day => (
          <div key={day} className="py-3 text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest px-2">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 border-l border-t border-slate-100">
        {renderCells()}
      </div>
    </div>
  );
};

export default CalendarView;
