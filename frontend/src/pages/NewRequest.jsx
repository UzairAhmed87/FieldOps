import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  Loader2, X, Navigation
} from 'lucide-react';

const NewRequest = () => {
  const navigate = useNavigate();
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
      const { data } = await axios.get('/api/categories');
      setCategories(data);
    } catch (err) {
      console.error('Failed to load categories');
    }
  };

  const handleSearchLocation = async (query) => {
    if (query.length < 3) return;
    try {
      const { data } = await axios.get(`https://nominatim.openstreetmap.org/search?format=json&q=${query}`);
      setSuggestions(data);
    } catch (err) { }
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
    setSubmitting(true);
    try {
      await axios.post('/api/jobs', formData);
      navigate('/dashboard');
    } catch (err) {
      alert('Failed to submit request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 animate-slide-up max-w-2xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight text-primary">New Service Request</h1>
          <p className="text-sm font-medium text-slate-500">Submit a new field service deployment request</p>
        </div>
        <button onClick={() => navigate('/dashboard')} className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-all">
          <X size={20} />
        </button>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="px-8 py-5 bg-slate-50/50 border-b border-slate-100">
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
                  onChange={e => {
                    const val = e.target.value;
                    setFormData({ 
                      ...formData, 
                      location: { ...formData.location, address: val } 
                    });
                    handleSearchLocation(val);
                  }}
                  className="input-field pl-10"
                  placeholder="Search address or landmark..."
                />
                {suggestions.length > 0 && (
                  <div className="absolute bottom-full left-0 w-full mb-2 bg-white border border-slate-200 rounded-xl shadow-2xl z-50 overflow-hidden max-h-60 overflow-y-auto animate-in fade-in slide-in-from-bottom-2">
                    {suggestions.map((s, i) => (
                      <button key={i} type="button" onClick={() => selectSuggestion(s)} className="w-full text-left px-5 py-3 hover:bg-slate-50 text-xs font-bold text-slate-600 tracking-tight transition-colors border-b border-slate-50 last:border-0 truncate">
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
