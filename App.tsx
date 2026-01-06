import React, { useState, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Job, JobConfig, JobStatus, Stats as StatsType } from './types';
import { generateVideo } from './services/geminiService';
import { Stats } from './components/Stats';
import { JobForm } from './components/JobForm';
import { JobTable } from './components/JobTable';
import { Settings, DownloadCloud, AlertTriangle, Key } from 'lucide-react';

const MAX_CONCURRENCY = 10;

function App() {
  const [apiKey, setApiKey] = useState<string>('');
  const [isAiStudio, setIsAiStudio] = useState(false);
  const [isKeyReady, setIsKeyReady] = useState(false);
  const [showApiInput, setShowApiInput] = useState(false);
  
  const [jobs, setJobs] = useState<Job[]>([]);
  const [processingCount, setProcessingCount] = useState(0);
  const [currentPlayingId, setCurrentPlayingId] = useState<string | null>(null);
  
  useEffect(() => {
    checkEnvironmentAndKey();
  }, []);

  const checkEnvironmentAndKey = async () => {
    const win = window as any;
    
    // Check if running in AI Studio
    if (win.aistudio) {
        setIsAiStudio(true);
        try {
           const hasKey = await win.aistudio.hasSelectedApiKey();
           setIsKeyReady(hasKey);
        } catch(e) {
            console.error("AI Studio Key Check Failed", e);
        }
    } else {
        // Fallback for standard web environment
        setIsAiStudio(false);
        const storedKey = sessionStorage.getItem('GEMINI_API_KEY');
        if (storedKey) {
            setApiKey(storedKey);
            setIsKeyReady(true);
        } else if (process.env.API_KEY) {
            // Environment variable fallback
            setIsKeyReady(true);
        } else {
            // No key found, show input
            setShowApiInput(true);
        }
    }
  };

  const handleSelectAiStudioKey = async () => {
    const win = window as any;
    if (win.aistudio) {
        try {
            await win.aistudio.openSelectKey();
            setIsKeyReady(true);
        } catch (e) {
            console.error("Failed to select key", e);
        }
    }
  };

  const handleManualKeySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const input = form.elements.namedItem('apiKey') as HTMLInputElement;
    const key = input.value.trim();
    if (key) {
        setApiKey(key);
        sessionStorage.setItem('GEMINI_API_KEY', key);
        setIsKeyReady(true);
        setShowApiInput(false);
    }
  };

  const addJobs = (config: JobConfig, quantity: number) => {
    const newJobs: Job[] = Array.from({ length: quantity }).map(() => ({
      id: uuidv4(),
      config: { ...config }, 
      status: JobStatus.PENDING,
      createdAt: Date.now(),
    }));
    setJobs(prev => [...prev, ...newJobs]);
  };

  const updateJobStatus = useCallback((id: string, status: JobStatus, videoUrl?: string, error?: string) => {
    setJobs(prev => prev.map(job => {
      if (job.id === id) {
        return {
          ...job,
          status,
          videoUrl,
          error,
          startedAt: status === JobStatus.PROCESSING ? Date.now() : job.startedAt,
          completedAt: (status === JobStatus.SUCCESS || status === JobStatus.FAILED) ? Date.now() : undefined
        };
      }
      return job;
    }));
  }, []);

  // Job Processor
  const processJob = useCallback(async (job: Job) => {
    updateJobStatus(job.id, JobStatus.PROCESSING);
    
    // Determine key to use: Manual State Key -> Env Var
    // Note: If isAiStudio is true, we pass undefined so service uses process.env.API_KEY injected by platform
    const keyToUse = isAiStudio ? undefined : (apiKey || process.env.API_KEY);

    try {
      const url = await generateVideo(keyToUse, job);
      updateJobStatus(job.id, JobStatus.SUCCESS, url);
    } catch (err: any) {
      if (err.message && err.message.includes("Requested entity was not found") && isAiStudio) {
          // Reset key state if key invalid in AI Studio
          setIsKeyReady(false);
      }
      updateJobStatus(job.id, JobStatus.FAILED, undefined, err.message);
    }
  }, [apiKey, isAiStudio, updateJobStatus]);

  // Queue Manager Effect
  useEffect(() => {
    const running = jobs.filter(j => j.status === JobStatus.PROCESSING).length;
    setProcessingCount(running);

    if (running < MAX_CONCURRENCY) {
       const slotsAvailable = MAX_CONCURRENCY - running;
       const pendingJobs = jobs.filter(j => j.status === JobStatus.PENDING);
       
       if (pendingJobs.length > 0) {
          const jobsToStart = pendingJobs.slice(0, slotsAvailable);
          jobsToStart.forEach(job => {
             processJob(job);
          });
       }
    }
  }, [jobs, processJob]);

  const handleRetry = (id: string) => {
     setJobs(prev => prev.map(j => j.id === id ? { ...j, status: JobStatus.PENDING, error: undefined } : j));
  };

  const handleDownload = (job: Job) => {
    if (job.videoUrl) {
      const a = document.createElement('a');
      a.href = job.videoUrl;
      a.download = `veo-gen-${job.id.slice(0, 8)}.mp4`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  const handleDownloadAll = () => {
    const successJobs = jobs.filter(j => j.status === JobStatus.SUCCESS && j.videoUrl);
    if (successJobs.length === 0) return;
    successJobs.forEach((job, index) => {
      setTimeout(() => {
        handleDownload(job);
      }, index * 1000);
    });
  };

  const stats: StatsType = {
    total: jobs.length,
    completed: jobs.filter(j => j.status === JobStatus.SUCCESS).length,
    failed: jobs.filter(j => j.status === JobStatus.FAILED).length,
    pending: jobs.filter(j => j.status === JobStatus.PENDING).length,
    processing: jobs.filter(j => j.status === JobStatus.PROCESSING).length,
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 pb-20">
      
      {/* Header */}
      <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
             <div className="bg-gradient-to-br from-indigo-500 to-purple-600 w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold shadow-lg">
               V
             </div>
             <div>
               <h1 className="text-xl font-bold text-white tracking-tight">Veo Batch Generator</h1>
               <div className="text-xs text-slate-500">Google Gemini AI • v1.0.0</div>
             </div>
          </div>
          
          <div className="flex items-center gap-3">
             {/* If not in AI Studio, show button to toggle manual input */}
             {!isAiStudio && (
                 <button 
                    onClick={() => setShowApiInput(!showApiInput)}
                    className={`p-2 rounded-lg transition-colors flex items-center gap-2 text-sm font-medium ${apiKey ? 'bg-slate-800 text-emerald-400 border border-emerald-900/50' : 'bg-rose-900/20 text-rose-400 animate-pulse'}`}
                 >
                    <Key size={16} />
                    {apiKey ? 'API Configured' : 'Set API Key'}
                 </button>
             )}
             <button className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors">
                <Settings size={20} />
             </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        
        {/* Manual API Key Input (Conditional) */}
        {showApiInput && !isAiStudio && (
          <div className="mb-8 bg-slate-900 border border-slate-700 p-6 rounded-lg shadow-2xl animate-in fade-in slide-in-from-top-4">
             <h3 className="text-lg font-semibold text-white mb-2 flex items-center gap-2">
               <Key className="text-amber-400" /> API Configuration
             </h3>
             <p className="text-slate-400 text-sm mb-4">
               Enter your Google Gemini API Key to enable video generation. 
               This key is stored locally in your browser session.
             </p>
             <form onSubmit={handleManualKeySubmit} className="flex gap-4">
               <input 
                 name="apiKey"
                 type="password" 
                 defaultValue={apiKey}
                 placeholder="AIzaSy..."
                 className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-4 py-2 text-white outline-none focus:ring-2 focus:ring-amber-500"
                 autoFocus
               />
               <button type="submit" className="bg-amber-600 hover:bg-amber-500 text-white px-6 py-2 rounded-lg font-bold transition-colors">
                 Save Key
               </button>
             </form>
          </div>
        )}

        {/* Stats Panel */}
        <Stats stats={stats} />

        {/* Job Submission Form */}
        <JobForm onAddJobs={addJobs} disabled={!isKeyReady} />

        {/* Actions Bar */}
        <div className="flex items-center justify-between mb-4">
           <h2 className="text-xl font-bold text-white">Queue Status</h2>
           {stats.completed > 0 && (
             <button 
               onClick={handleDownloadAll}
               className="flex items-center gap-2 bg-emerald-700/50 hover:bg-emerald-600/50 text-emerald-300 border border-emerald-800 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
             >
               <DownloadCloud size={16} /> Download All Successful
             </button>
           )}
        </div>

        {/* Job Table */}
        <JobTable 
          jobs={jobs} 
          onRetry={handleRetry} 
          onDownload={handleDownload} 
          onPlay={setCurrentPlayingId}
          currentPlayingId={currentPlayingId}
        />
        
      </main>
      
      {/* Footer warning if key missing and strictly in AI Studio Mode */}
      {!isKeyReady && isAiStudio && (
        <div className="fixed bottom-0 left-0 right-0 bg-rose-900/90 text-white p-4 text-center backdrop-blur-sm border-t border-rose-700 z-50 flex flex-col items-center justify-center gap-2">
           <div className="flex items-center justify-center gap-2 font-bold">
              <AlertTriangle /> API Key Selection Required
           </div>
           <p className="text-sm opacity-90">You must select a paid Google Cloud Project API Key to use Veo.</p>
           <button 
             onClick={handleSelectAiStudioKey}
             className="mt-2 bg-white text-rose-900 px-4 py-2 rounded font-bold hover:bg-slate-100 transition-colors"
           >
             Select API Key
           </button>
        </div>
      )}

      {/* Footer warning for Manual Mode */}
      {!isKeyReady && !isAiStudio && !showApiInput && (
         <div className="fixed bottom-0 left-0 right-0 bg-amber-900/90 text-white p-4 text-center backdrop-blur-sm border-t border-amber-700 z-50 flex flex-col items-center justify-center gap-2">
            <div className="flex items-center justify-center gap-2 font-bold">
               <AlertTriangle /> Setup Required
            </div>
            <p className="text-sm opacity-90">Please configure your API Key to start.</p>
            <button 
              onClick={() => setShowApiInput(true)}
              className="mt-2 bg-white text-amber-900 px-4 py-2 rounded font-bold hover:bg-slate-100 transition-colors"
            >
              Enter API Key
            </button>
         </div>
      )}
    </div>
  );
}

export default App;