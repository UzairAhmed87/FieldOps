import React, { useState, useEffect } from 'react';
import { getJobs } from '../api/jobService';
import CalendarView from '../components/common/CalendarView';

const CalendarPage = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const res = await getJobs({ limit: 100 });
      setJobs(res.data || []);
    } catch (err) {
      console.error('Fetch error', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-96 bg-white border border-slate-100 rounded-xl animate-pulse shadow-sm"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-slide-up">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight text-primary">Job Schedule</h1>
        <p className="text-sm font-medium text-slate-500">Visual calendar of all assigned service missions</p>
      </div>
      <CalendarView jobs={jobs} />
    </div>
  );
};

export default CalendarPage;
