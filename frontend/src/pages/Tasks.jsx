import React, { useState, useEffect } from 'react';
import { getJobs, updateJobStatus, resendStartCode } from '../api/jobService';
import {
  Play, CheckCircle2, Navigation,
  Loader2, AlertCircle, Clock, Shield, MapPin, KeyRound, X
} from 'lucide-react';
import StatusBadge from '../components/common/StatusBadge';

// ─── Code Entry Modal ────────────────────────────────────────────
const CodeModal = ({ job, action, onConfirm, onClose, loading, error }) => {
  const [code, setCode] = useState('');

  const isStart = action === 'in-progress';
  const label = isStart ? 'Start Code' : 'End Code';
  const hint = isStart
    ? 'Ask the client for the 6-digit start code.'
    : 'Ask the client for the 6-digit completion code.';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 p-6 space-y-5 animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isStart ? 'bg-primary/10 text-primary' : 'bg-emerald-50 text-emerald-600'}`}>
              <KeyRound size={20} strokeWidth={1.5} />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">{label}</p>
              <p className="text-xs text-slate-500 font-medium">{job.title}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
            <X size={18} />
          </button>
        </div>

        <p className="text-xs text-slate-500 font-medium">{hint}</p>

        <input
          type="text"
          inputMode="numeric"
          maxLength={6}
          value={code}
          onChange={e => setCode(e.target.value.replace(/\D/g, ''))}
          placeholder="000000"
          className="w-full text-center text-3xl font-bold tracking-[0.4em] border-2 border-slate-200 rounded-xl py-4 focus:outline-none focus:border-primary transition-colors"
          autoFocus
        />

        {error && (
          <div className="flex items-center gap-2 text-red-600 text-xs font-semibold bg-red-50 border border-red-100 rounded-lg px-3 py-2">
            <AlertCircle size={14} /> {error}
          </div>
        )}

        <button
          disabled={code.length !== 6 || loading}
          onClick={() => onConfirm(code)}
          className={`w-full py-3 rounded-xl text-sm font-bold text-white transition-all flex items-center justify-center gap-2 ${
            isStart ? 'bg-primary hover:bg-primary/90 disabled:bg-primary/40' : 'bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-300'
          }`}
        >
          {loading ? <Loader2 size={18} className="animate-spin" /> : isStart ? 'Start Job' : 'Complete Job'}
        </button>
      </div>
    </div>
  );
};

// ─── Tasks Page ──────────────────────────────────────────────────
const Tasks = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // { job, action }
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState('');
  const [pageError, setPageError] = useState('');

  useEffect(() => { fetchJobs(); }, []);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const res = await getJobs({ limit: 20 });
      setJobs(res.data || []);
    } catch {
      setPageError('Failed to load jobs. Please check connectivity.');
    } finally {
      setLoading(false);
    }
  };

  const openModal = (job, action) => {
    setModalError('');
    setModal({ job, action });
    // Re-send start code to client so they have it ready
    if (action === 'in-progress') {
      resendStartCode(job._id).catch(() => {});
    }
  };

  const closeModal = () => {
    setModal(null);
    setModalError('');
  };

  const handleCodeSubmit = async (code) => {
    setSubmitting(true);
    setModalError('');
    try {
      await updateJobStatus(modal.job._id, {
        status: modal.action,
        code,
        note: `Status ${modal.action} confirmed via client code.`
      });
      closeModal();
      fetchJobs();
    } catch (err) {
      setModalError(err.response?.data?.message || 'Invalid code. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center py-24 space-y-4">
      <Loader2 className="animate-spin text-primary" size={32} strokeWidth={1.5} />
      <p className="text-sm font-medium text-slate-400">Loading your schedule...</p>
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {modal && (
        <CodeModal
          job={modal.job}
          action={modal.action}
          onConfirm={handleCodeSubmit}
          onClose={closeModal}
          loading={submitting}
          error={modalError}
        />
      )}

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">My Tasks</h2>
          <p className="text-sm text-slate-500 font-medium">Manage and track your assigned service jobs</p>
        </div>
        <div className="flex items-center gap-2.5 bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-sm">
          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
          <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-slate-500">System Connected</span>
        </div>
      </div>

      {pageError && (
        <div className="bg-red-50 border border-red-100 p-4 rounded-xl flex items-start gap-3 text-red-600 font-semibold text-xs">
          <AlertCircle size={18} strokeWidth={2} className="shrink-0" />
          <span>{pageError}</span>
        </div>
      )}

      <div className="grid gap-6">
        {jobs.length === 0 ? (
          <div className="card text-center py-20 bg-white border-dashed border-2 flex flex-col items-center justify-center">
            <Shield className="text-slate-200 mb-4" size={56} strokeWidth={1} />
            <p className="text-slate-400 font-bold italic text-sm">No active jobs assigned at this time.</p>
          </div>
        ) : (
          jobs.map(job => (
            <div key={job._id} className="card p-0 overflow-hidden group hover:border-primary/20 hover:shadow-md">
              <div className="flex flex-col lg:flex-row divide-y lg:divide-y-0 lg:divide-x divide-slate-100">
                {/* Job Info */}
                <div className="flex-1 p-8 text-slate-900">
                  <div className="flex flex-wrap items-center gap-3 mb-6">
                    <StatusBadge status={job.status} />
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-50 px-2 py-0.5 rounded border border-slate-100">
                      {job.category?.name}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold mb-3 tracking-tight group-hover:text-primary transition-colors">{job.title}</h3>
                  <p className="text-slate-500 text-sm leading-relaxed mb-8 font-medium max-w-2xl">{job.description}</p>

                  <div className="flex flex-wrap gap-x-12 gap-y-6 pt-6 border-t border-slate-50">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-primary border border-slate-100 shadow-sm">
                        <MapPin size={18} strokeWidth={1.5} />
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1.5">Site Location</p>
                        <p className="text-xs font-bold text-slate-800 tracking-tight">{job.location?.address?.split(',')[0]}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-primary border border-slate-100 shadow-sm">
                        <Clock size={18} strokeWidth={1.5} />
                      </div>
                      <div>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1.5">Scheduled For</p>
                        <p className="text-xs font-bold text-slate-800 tracking-tight">
                          {new Date(job.scheduledDate).toLocaleDateString()} at {job.scheduledTime}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="bg-slate-50/50 lg:w-80 p-8 flex flex-col justify-center gap-4">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-1">Job Actions</p>

                  {job.status === 'assigned' && (
                    <button
                      onClick={() => openModal(job, 'in-progress')}
                      className="w-full btn-primary py-4 text-sm font-bold shadow-lg shadow-primary/10 flex items-center justify-center gap-2"
                    >
                      <Play size={16} strokeWidth={2} /> Start Job
                    </button>
                  )}

                  {job.status === 'in-progress' && (
                    <button
                      onClick={() => openModal(job, 'completed')}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white btn py-4 text-sm font-bold shadow-lg shadow-emerald-600/10 border border-emerald-600 flex items-center justify-center gap-2"
                    >
                      <CheckCircle2 size={16} strokeWidth={2} /> Complete Job
                    </button>
                  )}

                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${job.location?.coordinates[1]},${job.location?.coordinates[0]}`}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full btn-secondary py-3 text-xs font-bold flex items-center justify-center gap-2"
                  >
                    <Navigation size={16} strokeWidth={1.5} /> Open Navigation
                  </a>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Tasks;
