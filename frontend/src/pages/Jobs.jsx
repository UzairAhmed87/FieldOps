import React, { useState, useEffect } from 'react';
import { getJobs, assignJob as assignJobApi } from '../api/jobService';
import { getTechnicians } from '../api/techService';
import { 
  Briefcase, Search, Filter, ExternalLink, 
  Check, X, Loader2
} from 'lucide-react';
import StatusBadge from '../components/common/StatusBadge';

const Jobs = () => {
  const [jobs, setJobs] = useState([]);
  const [technicians, setTechnicians] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);

  useEffect(() => {
    fetchData();
  }, [page, searchTerm]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchTerm(searchInput);
      if (page !== 1) setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [jobsRes, techsRes] = await Promise.all([
        getJobs({ page, limit: 10, search: searchTerm }),
        getTechnicians({ limit: 50 })
      ]);
      setJobs(jobsRes.data || []);
      setTotalPages(jobsRes.totalPages || 1);
      setTechnicians(techsRes.data || []);
    } catch (err) {
      console.error('Fetch error', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAssign = async (techId) => {
    try {
      await assignJobApi(selectedJob._id, { technicianId: techId });
      setShowAssignModal(false);
      setSelectedJob(null);
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Assignment failed.');
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {[1,2,3,4].map(i => <div key={i} className="h-16 bg-white border border-slate-100 rounded-xl animate-pulse shadow-sm"></div>)}
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight text-primary">Service Jobs</h1>
          <p className="text-sm font-medium text-slate-500">Manage field service requests and scheduling</p>
        </div>
        <div className="flex items-center gap-3">
           <div className="relative hidden md:block">
             <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
             <input 
               value={searchInput}
               onChange={e => setSearchInput(e.target.value)}
               className="pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-primary/10 focus:border-primary w-64" 
               placeholder="Search jobs..." 
             />
           </div>
           <button className="btn-secondary px-3"><Filter size={16}/></button>
        </div>
      </div>

      <div className="table-container">
        <table className="w-full">
          <thead>
            <tr>
              <th className="th-header">Job Title</th>
              <th className="th-header">Category</th>
              <th className="th-header">Status</th>
              <th className="th-header">Assigned To</th>
              <th className="th-header text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {jobs.length === 0 ? (
              <tr><td colSpan="5" className="p-16 text-center text-slate-400 font-medium">No active jobs found.</td></tr>
            ) : (
              jobs.map(job => (
                <tr key={job._id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="td-cell font-bold text-slate-900 max-w-xs truncate">{job.title}</td>
                  <td className="td-cell">
                    <span className="text-[10px] font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded uppercase tracking-wider">{job.category?.name || 'GEN'}</span>
                  </td>
                  <td className="td-cell">
                    <StatusBadge status={job.status} />
                  </td>
                  <td className="td-cell">
                    {job.technician ? (
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center text-[10px] text-primary font-bold">
                          {job.technician.name.charAt(0)}
                        </div>
                        <span className="text-slate-700 font-bold text-xs tracking-tight">{job.technician.name}</span>
                      </div>
                    ) : <span className="text-slate-300 font-medium text-xs">Unassigned</span>}
                  </td>
                  <td className="td-cell text-right">
                    {job.status === 'pending' ? (
                      <button 
                        onClick={() => { setSelectedJob(job); setShowAssignModal(true); }}
                        className="text-xs font-bold text-primary hover:underline transition-all"
                      >
                        Assign Technician
                      </button>
                    ) : (
                      <button className="text-slate-300 hover:text-primary transition-colors"><ExternalLink size={16} /></button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-4 pt-2">
          <button disabled={page === 1} onClick={() => setPage(page-1)} className="btn-secondary px-4 py-2 text-sm rounded-lg hover:bg-slate-100 disabled:opacity-50">Previous</button>
          <span className="text-sm font-bold text-slate-500">Page {page} of {totalPages}</span>
          <button disabled={page >= totalPages} onClick={() => setPage(page+1)} className="btn-secondary px-4 py-2 text-sm rounded-lg hover:bg-slate-100 disabled:opacity-50">Next</button>
        </div>
      )}

      {/* Assignment Modal */}
      {showAssignModal && selectedJob && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
               <div>
                 <h3 className="font-bold text-slate-900">Assign Technician</h3>
                 <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-0.5">Scheduling workflow</p>
               </div>
              <button onClick={() => { setShowAssignModal(false); setSelectedJob(null); }} className="text-slate-400 hover:text-slate-600 transition-all p-1 hover:bg-slate-100 rounded-lg"><X size={20}/></button>
            </div>
            <div className="p-6">
              <p className="text-sm text-slate-600 mb-6 font-medium">Select an available technician for <span className="font-bold text-slate-900">"{selectedJob?.title}"</span>.</p>
              <div className="space-y-2 max-h-80 overflow-y-auto pr-2 custom-scrollbar">
                {technicians
                  .filter(tech => tech.skills?.some(s => s._id === selectedJob?.category?._id))
                  .map(tech => (
                    <button
                      key={tech._id}
                      onClick={() => handleAssign(tech._id)}
                      className="w-full flex items-center justify-between p-4 rounded-xl border border-slate-100 hover:border-primary hover:bg-primary/[0.02] transition-all text-left group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl flex items-center justify-center border border-slate-200 bg-white text-slate-400 group-hover:border-primary group-hover:bg-primary group-hover:text-white transition-all">
                          <Check size={18} strokeWidth={2.5} />
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 tracking-tight">{tech.name}</p>
                          <p className="text-[10px] text-primary font-bold uppercase tracking-wider mt-0.5">Qualified Technician</p>
                        </div>
                      </div>
                    </button>
                  ))
                }
                {technicians.filter(tech => tech.skills?.some(s => s._id === selectedJob?.category?._id)).length === 0 && (
                  <div className="p-12 text-center bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
                    <p className="text-sm text-slate-400 font-bold italic">No specialized technicians available for this category.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Jobs;
