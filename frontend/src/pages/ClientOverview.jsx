import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Plus, MapPin, Clock, Calendar, 
  Loader2, X, Navigation, ShieldCheck, Headphones
} from 'lucide-react';
import StatusBadge from '../components/common/StatusBadge';

const ClientOverview = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get('/api/jobs');
      setJobs(data);
    } catch (err) {
      console.error('Fetch error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Service Dashboard</h2>
          <p className="text-sm text-slate-500 font-medium">Monitor and manage your active service requests</p>
        </div>
        <a href="/new-request" className="btn-primary px-6 py-2.5 inline-flex items-center">
          <Plus size={18} strokeWidth={2} className="mr-2" /> New Request
        </a>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Recent Activity</span>
            <div className="h-px flex-1 bg-slate-200/60 ml-4"></div>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1,2,3].map(i => <div key={i} className="h-32 bg-white border border-slate-100 rounded-xl animate-pulse shadow-sm"></div>)}
            </div>
          ) : jobs.length === 0 ? (
            <div className="card text-center py-20 bg-white border-dashed border-2 flex flex-col items-center justify-center">
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                 <ShieldCheck className="text-slate-200" size={32} />
              </div>
              <p className="text-slate-400 font-bold italic text-sm">No active service requests found.</p>
              <a href="/new-request" className="mt-4 text-xs font-bold text-primary hover:underline">Create your first request</a>
            </div>
          ) : (
            <div className="grid gap-4">
              {jobs.map(job => (
                <div key={job._id} className="card p-0 overflow-hidden group hover:border-primary/20 hover:shadow-md">
                  <div className="flex flex-col sm:flex-row divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
                    <div className="flex-1 p-6">
                      <div className="flex items-center gap-3 mb-4">
                        <StatusBadge status={job.status} />
                        <span className="text-[10px] font-bold text-slate-400 tracking-wider uppercase bg-slate-100 px-1.5 py-0.5 rounded">{job.category?.name}</span>
                      </div>
                      <h3 className="text-lg font-bold text-slate-900 group-hover:text-primary transition-colors tracking-tight">{job.title}</h3>
                      <p className="text-sm text-slate-500 line-clamp-2 mt-2 font-medium leading-relaxed">{job.description}</p>
                      <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[11px] text-slate-400 font-bold uppercase tracking-wider">
                        <div className="flex items-center gap-1.5"><MapPin size={12} strokeWidth={2} /> {job.location?.address.split(',')[0]}</div>
                        <div className="flex items-center gap-1.5"><Calendar size={12} strokeWidth={2} /> {new Date(job.scheduledDate).toLocaleDateString()}</div>
                        <div className="flex items-center gap-1.5"><Clock size={12} strokeWidth={2} /> {job.scheduledTime}</div>
                      </div>
                    </div>
                    {job.technician && (
                      <div className="bg-slate-50/50 p-6 flex flex-col justify-center gap-3 min-w-[220px]">
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Assigned Technician</p>
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-white border border-slate-200 flex items-center justify-center text-primary font-bold shadow-sm">
                            {job.technician.name.charAt(0)}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-800 tracking-tight">{job.technician.name}</p>
                            <p className="text-[10px] text-primary font-bold uppercase mt-0.5">Specialist</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6">
           <div className="card bg-primary text-white border-0 shadow-xl shadow-primary/20 p-8">
             <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center mb-6 border border-white/10">
               <Headphones size={24} strokeWidth={1.5} />
             </div>
             <p className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-80 mb-2">Priority Support</p>
             <h4 className="text-xl font-bold tracking-tight leading-tight mb-6">Need technical help or custom logistics?</h4>
             <button className="w-full bg-white text-primary font-bold py-3.5 rounded-xl text-sm hover:bg-slate-50 transition-colors shadow-lg">
               Contact Support
             </button>
           </div>
           
           <div className="card bg-slate-900 text-white border-0 overflow-hidden relative p-8">
             <div className="absolute top-[-20px] right-[-20px] w-32 h-32 bg-primary rounded-full blur-3xl opacity-20"></div>
             <div className="relative z-10">
               <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-6">Network Health</p>
               <div className="flex items-center justify-between py-4 border-b border-white/10">
                 <span className="text-xs font-semibold text-slate-300">Global Infrastructure</span>
                 <span className="flex items-center gap-2 text-emerald-400 font-bold text-[10px] uppercase tracking-wider bg-emerald-400/10 px-2 py-1 rounded-full"><div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></div> Online</span>
               </div>
               <div className="flex items-center justify-between py-4">
                 <span className="text-xs font-semibold text-slate-300">API Latency</span>
                 <span className="text-xs font-bold font-mono">24ms</span>
               </div>
             </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default ClientOverview;
