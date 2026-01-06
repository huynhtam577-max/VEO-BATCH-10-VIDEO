import React from 'react';
import { Job, JobStatus } from '../types';
import { Play, Download, RefreshCw, AlertTriangle, Loader2 } from 'lucide-react';

interface JobTableProps {
  jobs: Job[];
  onRetry: (id: string) => void;
  onDownload: (job: Job) => void;
  currentPlayingId: string | null;
  onPlay: (id: string | null) => void;
}

export const JobTable: React.FC<JobTableProps> = ({ 
  jobs, 
  onRetry, 
  onDownload,
  currentPlayingId,
  onPlay
}) => {
  
  if (jobs.length === 0) {
    return (
      <div className="text-center py-12 text-slate-500 border-2 border-dashed border-slate-800 rounded-lg">
        No jobs in queue. Add a job above to get started.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-slate-700 shadow-xl">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-slate-800 text-slate-300 text-sm uppercase tracking-wider">
            <th className="p-4 font-semibold w-16 text-center">#</th>
            <th className="p-4 font-semibold w-64">Prompt</th>
            <th className="p-4 font-semibold w-32">Model</th>
            <th className="p-4 font-semibold w-24">Ratio</th>
            <th className="p-4 font-semibold w-32">Status</th>
            <th className="p-4 font-semibold w-48 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-700 bg-slate-900">
          {jobs.map((job, index) => {
            const isPlaying = currentPlayingId === job.id;
            
            return (
              <tr key={job.id} className="hover:bg-slate-800/50 transition-colors group">
                <td className="p-4 text-center text-slate-500 font-mono text-sm">{index + 1}</td>
                <td className="p-4">
                  <div className="text-white font-medium line-clamp-2 text-sm">{job.config.prompt}</div>
                  <div className="text-xs text-slate-500 mt-1">{job.config.inputType}</div>
                </td>
                <td className="p-4 text-slate-300 text-sm">
                   <span className="bg-slate-800 px-2 py-1 rounded text-xs border border-slate-700">
                     {job.config.model.split('-')[1]}
                   </span>
                </td>
                <td className="p-4 text-slate-400 text-sm">{job.config.aspectRatio}</td>
                <td className="p-4">
                  {job.status === JobStatus.PENDING && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-800 text-slate-400 border border-slate-700">
                      Pending
                    </span>
                  )}
                  {job.status === JobStatus.PROCESSING && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-blue-900/30 text-blue-400 border border-blue-900/50">
                      <Loader2 size={12} className="animate-spin" /> Processing
                    </span>
                  )}
                  {job.status === JobStatus.SUCCESS && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-900/30 text-emerald-400 border border-emerald-900/50">
                      Success
                    </span>
                  )}
                  {job.status === JobStatus.FAILED && (
                    <div className="group relative">
                      <span className="cursor-help inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-rose-900/30 text-rose-400 border border-rose-900/50">
                        <AlertTriangle size={12} /> Failed
                      </span>
                      {/* Tooltip for error */}
                      <div className="absolute left-0 bottom-full mb-2 w-48 p-2 bg-slate-800 text-xs text-rose-200 rounded border border-rose-900 shadow-lg hidden group-hover:block z-10">
                        {job.error || "Unknown error"}
                      </div>
                    </div>
                  )}
                </td>
                <td className="p-4 text-right">
                  <div className="flex items-center justify-end gap-2">
                    {job.status === JobStatus.SUCCESS && job.videoUrl && (
                      <>
                         {isPlaying ? (
                            <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4" onClick={() => onPlay(null)}>
                               <div className="relative max-w-4xl w-full bg-black rounded-lg overflow-hidden border border-slate-700 shadow-2xl" onClick={e => e.stopPropagation()}>
                                  <video 
                                    src={job.videoUrl} 
                                    controls 
                                    autoPlay 
                                    className="w-full h-auto max-h-[80vh]"
                                  />
                                  <button 
                                    onClick={() => onPlay(null)}
                                    className="absolute top-4 right-4 bg-slate-900/80 text-white p-2 rounded-full hover:bg-slate-700"
                                  >
                                    ✕
                                  </button>
                               </div>
                            </div>
                         ) : (
                            <button 
                                onClick={() => onPlay(job.id)}
                                className="p-2 text-indigo-400 hover:text-white hover:bg-indigo-600 rounded-md transition-colors"
                                title="Preview"
                            >
                                <Play size={16} />
                            </button>
                         )}

                        <button 
                          onClick={() => onDownload(job)}
                          className="p-2 text-emerald-400 hover:text-white hover:bg-emerald-600 rounded-md transition-colors"
                          title="Download"
                        >
                          <Download size={16} />
                        </button>
                      </>
                    )}
                    
                    {job.status === JobStatus.FAILED && (
                      <button 
                        onClick={() => onRetry(job.id)}
                        className="p-2 text-slate-400 hover:text-white hover:bg-slate-600 rounded-md transition-colors"
                        title="Retry"
                      >
                        <RefreshCw size={16} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
