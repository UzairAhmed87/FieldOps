import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { getCategories } from '../api/categoryService';
import { createJob } from '../api/jobService';
import { 
  Loader2, X, Navigation
} from 'lucide-react';

const NewRequest = () => {
  const navigate = useNavigate();
  const searchTimeout = useRef(null);
  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState({
    title: '', description: '', category: '', 
    scheduledDate: '', scheduledTime: '', location: null
  });
  const [suggestions, setSuggestions] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await getCategories({ limit: 50 });
      setCategories(res.data || []);
    } catch (err) {
      console.error('Failed to load categories');
    }
  };

  const handleAddressChange = (val) => {
    setFormData({ 
      ...formData, 
      location: { ...formData.location, address: val, coordinates: null } 
    });
    
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    
    if (val.length < 3) {
      setSuggestions([]);
      return;
    }
    
    searchTimeout.current = setTimeout(async () => {
      try {
        const { data } = await axios.get(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(val)}`);
        setSuggestions(data);
      } catch (err) { }
    }, 600);
  };

  const selectSuggestion = (s) => {
    setFormData({ 
      ...formData, 
      location: { 
        type: 'Point', 
        coordinates: [parseFloat(s.lon), parseFloat(s.lat)], 
        address: s.display_name 
      } 
    });
    setSuggestions([]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.location || !formData.location.coordinates || formData.location.coordinates.length !== 2) {
      alert('Please select a valid location from the suggestions dropdown.');
      return;
    }
    setSubmitting(true);
    try {
      await createJob(formData);
      navigate('/dashboard');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 animate-slide-up max-w-2xl mx-auto pb-32">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight text-primary">New Service Request</h1>
          <p className="text-sm font-medium text-slate-500">Submit a new field service deployment request</p>
        </div>
        <button onClick={() => navigate('/dashboard')} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-all">
          <X size={20} />
        </button>
      </div>

      <div className="card p-0 overflow-visible relative">
        <div className="px-8 py-5 bg-slate-50/50 border-b border-slate-100 rounded-t-2xl">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Deployment Initiation</p>
        </div>
        
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          <div className="space-y-5">
            <div>
              <label className="label-text">Job Title</label>
              <input 
                required 
                placeholder="e.g. Electrical system inspection"
                className="input-field"
                onChange={e => setFormData({...formData, title: e.target.value})}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="label-text">Category</label>
                <select 
                  required
                  className="input-field appearance-none cursor-pointer"
                  onChange={e => setFormData({...formData, category: e.target.value})}
                >
                  <option value="">Select Category</option>
                  {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="label-text">Preferred Schedule</label>
                <div className="flex gap-2">
                  <input type="date" required className="flex-1 input-field text-xs uppercase" onChange={e => setFormData({...formData, scheduledDate: e.target.value})} />
                  <input type="time" required className="w-[100px] input-field text-xs" onChange={e => setFormData({...formData, scheduledTime: e.target.value})} />
                </div>
              </div>
            </div>

            <div className="relative">
              <label className="label-text">Site Location</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-primary transition-colors">
                  <Navigation size={16} strokeWidth={1.5} />
                </div>
                <input 
                  required
                  value={formData.location?.address || ''}
                  onChange={e => handleAddressChange(e.target.value)}
                  className="input-field pl-10 relative z-10"
                  placeholder="Search address or landmark..."
                />
                {suggestions.length > 0 && (
                  <div className="absolute top-full left-0 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-xl z-[100] max-h-60 overflow-y-auto animate-in fade-in slide-in-from-top-2">
                    {suggestions.map((s, i) => (
                      <button key={i} type="button" onClick={() => selectSuggestion(s)} className="w-full text-left px-4 py-3 hover:bg-slate-50 text-xs font-bold text-slate-600 tracking-tight transition-colors border-b border-slate-50 last:border-0">
                        {s.display_name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className="label-text">Job Description</label>
              <textarea 
                required 
                rows="3"
                placeholder="Provide details about the work required..."
                className="input-field min-h-[100px]"
                onChange={e => setFormData({...formData, description: e.target.value})}
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={submitting}
            className="w-full btn-primary py-4 mt-2 overflow-hidden group shadow-lg"
          >
            {submitting ? <Loader2 className="animate-spin" size={20} /> : 'Submit Request'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default NewRequest;
