import React, { useState, useEffect } from 'react';
import { getTechnicians, onboardTechnician, updateTechnician as updateTechApi } from '../api/techService';
import { getCategories } from '../api/categoryService';
import { 
  Users, UserPlus, Edit2, Loader2, X
} from 'lucide-react';

const Technicians = () => {
  const [technicians, setTechnicians] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState('');

  useEffect(() => {
    fetchData();
  }, [page]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [techsRes, catsRes] = await Promise.all([
        getTechnicians({ page, limit: 9 }),
        getCategories({ limit: 50 })
      ]);
      setTechnicians(techsRes.data || []);
      setTotalPages(techsRes.totalPages || 1);
      setCategories(catsRes.data || []);
    } catch (err) {
      console.error('Fetch error', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOnboardTechnician = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setActionError('');
    const skills = Array.from(e.target.skills.selectedOptions).map(o => o.value);
    try {
      await onboardTechnician({
        name: e.target.name.value,
        email: e.target.email.value,
        password: e.target.password.value,
        skills
      });
      setShowModal(false);
      fetchData();
    } catch (err) { 
      setActionError(err.response?.data?.message || 'Technician onboarding failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateTechnician = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setActionError('');
    const skills = Array.from(e.target.skills.selectedOptions).map(o => o.value);
    try {
      await updateTechApi(editingItem.data._id, {
        name: e.target.name.value,
        email: e.target.email.value,
        skills
      });
      setEditingItem(null);
      fetchData();
    } catch (err) {
      setActionError('Update failed.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {[1,2,3].map(i => <div key={i} className="h-32 bg-white border border-slate-100 rounded-xl animate-pulse shadow-sm"></div>)}
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-slide-up">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight text-primary">Technicians</h1>
          <p className="text-sm font-medium text-slate-500">Manage field staff and technical specialties</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary">
          <UserPlus size={16} strokeWidth={1.5} className="mr-2" /> Add Technician
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {technicians.map(tech => (
          <div key={tech._id} className="card p-5 group hover:border-primary/20 transition-all hover:shadow-md">
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary border border-primary/10">
                <Users size={24} strokeWidth={1.5} />
              </div>
              <div className="flex gap-2">
                <button onClick={() => setEditingItem({ type: 'technician', data: tech })} className="p-1.5 text-slate-300 hover:text-primary transition-colors hover:bg-slate-50 rounded-lg">
                  <Edit2 size={16}/>
                </button>
              </div>
            </div>
            <h3 className="font-bold text-slate-900 text-lg tracking-tight truncate">{tech.name}</h3>
            <p className="text-xs text-slate-500 font-medium truncate mb-4">{tech.email}</p>
            <div className="flex flex-wrap gap-1.5 mt-auto">
              {tech.skills?.map(s => (
                <span key={s._id} className="text-[9px] font-bold border border-slate-200 text-slate-500 px-2 py-0.5 rounded-full uppercase tracking-wider">{s.name}</span>
              ))}
            </div>
          </div>
        ))}
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-4 pt-4">
          <button disabled={page === 1} onClick={() => setPage(page-1)} className="btn-secondary px-4 py-2 text-sm rounded-lg hover:bg-slate-100 disabled:opacity-50">Previous</button>
          <span className="text-sm font-bold text-slate-500">Page {page} of {totalPages}</span>
          <button disabled={page >= totalPages} onClick={() => setPage(page+1)} className="btn-secondary px-4 py-2 text-sm rounded-lg hover:bg-slate-100 disabled:opacity-50">Next</button>
        </div>
      )}

      {/* Technician Modal (Create/Edit) */}
      {(showModal || editingItem) && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
               <span className="font-bold text-slate-900">{editingItem ? 'Edit Technician' : 'Add New Technician'}</span>
              <button onClick={() => { setShowModal(false); setEditingItem(null); setActionError(''); }} className="p-1 hover:bg-slate-100 rounded-lg"><X size={18} className="text-slate-400"/></button>
            </div>
            <form onSubmit={editingItem ? handleUpdateTechnician : handleOnboardTechnician} className="p-6 space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="label-text">Full Name</label>
                  <input name="name" required defaultValue={editingItem?.data.name} className="input-field" placeholder="Jane Doe" />
                </div>
                <div className={editingItem ? 'col-span-2' : ''}>
                  <label className="label-text">Work Email</label>
                  <input name="email" type="email" required defaultValue={editingItem?.data.email} className="input-field" placeholder="jane@fieldops.com" />
                </div>
                {!editingItem && (
                  <div>
                    <label className="label-text">Temporary Password</label>
                    <input name="password" type="password" required className="input-field" placeholder="••••••••" />
                  </div>
                )}
              </div>
              <div>
                <label className="label-text">Skills & Specialties</label>
                <select name="skills" multiple required defaultValue={editingItem?.data.skills.map(s => s._id)} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2 shadow-inner h-32 outline-none focus:ring-2 focus:ring-primary/10 transition-all custom-scrollbar py-2 font-medium text-sm">
                  {categories.map(c => (
                    <option key={c._id} value={c._id} className="py-2 px-3 rounded-lg hover:bg-primary/10 cursor-pointer">{c.name}</option>
                  ))}
                </select>
                <p className="mt-2 text-[10px] text-slate-400 font-bold uppercase tracking-widest px-1">Hold Ctrl/Cmd to multi-select</p>
              </div>
              {actionError && <p className="text-xs font-bold text-red-600">!<span className="ml-2">{actionError}</span></p>}
              <button disabled={submitting} className="w-full btn-primary py-3 mt-2 relative">
                {submitting ? <Loader2 className="animate-spin" size={20}/> : (editingItem ? 'Save Changes' : 'Complete Onboarding')}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Technicians;
