import React, { useState, useEffect } from 'react';
import { getJobs } from '../api/jobService';
import { 
  CheckCircle2, MapPin, Clock, Loader2, Shield
} from 'lucide-react';
import StatusBadge from '../components/common/StatusBadge';

const History = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const res = await getJobs({ status: 'completed', limit: 50 });
      setJobs(res.data || []);
    } catch (err) {
      console.error('Fetch error', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-24 space-y-4">
      <Loader2 className="animate-spin text-primary" size={32} strokeWidth={1.5} />
      <p className="text-sm font-medium text-slate-400">Loading history...</p>
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">Completed Jobs</h2>
        <p className="text-sm text-slate-500 font-medium">History of all your completed service assignments</p>
      </div>

      <div className="grid gap-4">
        {jobs.length === 0 ? (
          <div className="card text-center py-20 bg-white border-dashed border-2 flex flex-col items-center justify-center">
            <Shield className="text-slate-200 mb-4" size={56} strokeWidth={1} />
            <p className="text-slate-400 font-bold italic text-sm">No completed jobs yet.</p>
          </div>
        ) : (
          jobs.map(job => (
            <div key={job._id} className="card p-6 hover:border-primary/20 transition-all hover:shadow-md">
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <StatusBadge status={job.status} />
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-50 px-2 py-0.5 rounded border border-slate-100">{job.category?.name}</span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 tracking-tight mb-2">{job.title}</h3>
              <p className="text-slate-500 text-sm leading-relaxed font-medium mb-4">{job.description}</p>
              <div className="flex flex-wrap gap-x-8 gap-y-3 text-[11px] text-slate-400 font-bold uppercase tracking-wider pt-4 border-t border-slate-50">
                <div className="flex items-center gap-1.5"><MapPin size={12} strokeWidth={2} /> {job.location?.address?.split(',')[0]}</div>
                <div className="flex items-center gap-1.5"><Clock size={12} strokeWidth={2} /> {new Date(job.scheduledDate).toLocaleDateString()}</div>
                <div className="flex items-center gap-1.5"><CheckCircle2 size={12} strokeWidth={2} /> Completed</div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default History;
