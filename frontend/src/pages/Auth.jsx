import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { 
  Mail, Lock, User, ShieldCheck, 
  ArrowRight, Loader2, AlertCircle
} from 'lucide-react';

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (isLogin) {
        await login(formData.email, formData.password);
      } else {
        await register({ ...formData, role: 'client' });
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:20px_20px]">
      <div className="w-full max-w-[400px] animate-in fade-in slide-in-from-bottom-4 duration-500">
        
        {/* Brand Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-primary rounded-xl shadow-lg shadow-primary/10 mb-6 transition-transform hover:scale-105 active:scale-95 cursor-pointer">
            <ShieldCheck className="text-white" size={28} strokeWidth={1.5} />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            FieldOps <span className="text-primary font-medium tracking-normal text-lg opacity-80">Workspace</span>
          </h1>
          <p className="mt-2 text-sm font-medium text-slate-500">
            Professional Field Service Management
          </p>
        </div>

        <div className="card bg-white p-8 border-slate-200/60 shadow-xl shadow-slate-200/50">
          <h2 className="text-lg font-bold text-slate-900 mb-6">
            {isLogin ? 'Welcome back' : 'Get started'}
          </h2>

          {error && (
            <div className="mb-6 bg-red-50 text-red-600 p-3 rounded-lg text-xs font-semibold border border-red-100 flex items-center gap-3 animate-in shake duration-300">
              <AlertCircle size={16} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div>
                <label className="label-text" htmlFor="name">Full Name</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-primary transition-colors">
                    <User size={16} strokeWidth={1.5} />
                  </div>
                  <input 
                    id="name"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="input-field pl-10"
                    placeholder="Jane Cooper"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="label-text" htmlFor="email">Work Email</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-primary transition-colors">
                  <Mail size={16} strokeWidth={1.5} />
                </div>
                <input 
                  id="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="input-field pl-10"
                  placeholder="name@company.com"
                />
              </div>
            </div>

            <div>
              <label className="label-text" htmlFor="password">Password</label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-primary transition-colors">
                  <Lock size={16} strokeWidth={1.5} />
                </div>
                <input 
                  id="password"
                  type="password"
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                  className="input-field pl-10 font-mono"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button 
              disabled={loading}
              className="w-full btn-primary py-2.5 mt-2 group"
            >
              {loading ? (
                <Loader2 className="animate-spin" size={18} />
              ) : (
                <>
                  <span className="mr-2">{isLogin ? 'Sign In' : 'Create Account'}</span>
                  <ArrowRight size={16} strokeWidth={2} className="translate-x-0 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          <div className="mt-8 text-center">
            <button 
              onClick={() => { setIsLogin(!isLogin); setError(''); }}
              className="text-xs font-semibold text-slate-500 hover:text-primary transition-colors tracking-tight"
            >
              {isLogin ? "New to FieldOps? Create an account" : "Already have an account? Sign in"}
            </button>
          </div>
        </div>
        
        <div className="mt-8 flex items-center justify-center gap-8">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5 opacity-60">
            <div className="w-1 h-1 bg-slate-300 rounded-full"></div> Professional Service
          </span>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5 opacity-60">
            <div className="w-1 h-1 bg-slate-300 rounded-full"></div> Managed Logistics
          </span>
        </div>
      </div>
    </div>
  );
};

export default Auth;
