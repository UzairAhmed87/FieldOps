import React from 'react';
import { Compass } from 'lucide-react';

const MapView = () => {
  return (
    <div className="space-y-6 animate-slide-up">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight text-primary">Map View</h1>
        <p className="text-sm font-medium text-slate-500">Visual map of your assigned service locations</p>
      </div>
      <div className="card h-[600px] flex items-center justify-center bg-slate-50 border-dashed border-2 text-slate-400">
         <div className="text-center">
            <Compass size={48} strokeWidth={1} className="mx-auto mb-4 opacity-20" />
            <p className="font-bold uppercase tracking-widest text-[11px]">Map-based Job View - Coming Soon</p>
         </div>
      </div>
    </div>
  );
};

export default MapView;
