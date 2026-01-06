import React from 'react';
import { Stats as StatsType } from '../types';
import { Activity, CheckCircle, AlertCircle, Clock, Layers } from 'lucide-react';

interface StatsProps {
  stats: StatsType;
}

export const Stats: React.FC<StatsProps> = ({ stats }) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
      <div className="bg-slate-800 p-4 rounded-lg border border-slate-700 flex flex-col items-center justify-center">
        <div className="text-slate-400 text-xs uppercase font-semibold mb-1 flex items-center gap-1">
            <Layers size={14} /> Total
        </div>
        <div className="text-2xl font-bold text-white">{stats.total}</div>
      </div>
      
      <div className="bg-slate-800 p-4 rounded-lg border border-slate-700 flex flex-col items-center justify-center">
        <div className="text-emerald-400 text-xs uppercase font-semibold mb-1 flex items-center gap-1">
             <CheckCircle size={14} /> Completed
        </div>
        <div className="text-2xl font-bold text-emerald-400">{stats.completed}</div>
      </div>

      <div className="bg-slate-800 p-4 rounded-lg border border-slate-700 flex flex-col items-center justify-center">
        <div className="text-blue-400 text-xs uppercase font-semibold mb-1 flex items-center gap-1">
             <Activity size={14} /> Running
        </div>
        <div className="text-2xl font-bold text-blue-400">{stats.processing}/10</div>
      </div>

      <div className="bg-slate-800 p-4 rounded-lg border border-slate-700 flex flex-col items-center justify-center">
        <div className="text-amber-400 text-xs uppercase font-semibold mb-1 flex items-center gap-1">
             <Clock size={14} /> Queue
        </div>
        <div className="text-2xl font-bold text-amber-400">{stats.pending}</div>
      </div>

      <div className="bg-slate-800 p-4 rounded-lg border border-slate-700 flex flex-col items-center justify-center">
        <div className="text-rose-400 text-xs uppercase font-semibold mb-1 flex items-center gap-1">
             <AlertCircle size={14} /> Failed
        </div>
        <div className="text-2xl font-bold text-rose-400">{stats.failed}</div>
      </div>
    </div>
  );
};
