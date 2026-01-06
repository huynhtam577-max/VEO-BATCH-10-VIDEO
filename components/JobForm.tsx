import React, { useState, useRef } from 'react';
import { JobConfig, InputType, AspectRatio, MODEL_MAPPING, ModelKey } from '../types';
import { Plus, Image as ImageIcon, Type, Film } from 'lucide-react';

interface JobFormProps {
  onAddJobs: (config: JobConfig, count: number) => void;
  disabled?: boolean;
}

export const JobForm: React.FC<JobFormProps> = ({ onAddJobs, disabled }) => {
  const [prompt, setPrompt] = useState('');
  const [inputType, setInputType] = useState<InputType>(InputType.IMAGE);
  const [selectedModel, setSelectedModel] = useState<ModelKey>('Veo 3.1 Fast');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>(AspectRatio.RATIO_16_9);
  const [quantity, setQuantity] = useState(1);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [imageMimeType, setImageMimeType] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageBase64(reader.result as string);
        setImageMimeType(file.type);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    if (inputType === InputType.IMAGE && !imageBase64) return;

    onAddJobs({
      prompt,
      inputType,
      model: MODEL_MAPPING[selectedModel],
      aspectRatio,
      imageBase64: imageBase64 || undefined,
      imageMimeType: imageMimeType || undefined,
      quantity: 1, // This is just config storage, quantity handled by adding N jobs
    }, quantity);

    // Reset some fields for convenience
    setPrompt('');
    // Keep Model & Ratio & InputType as they are often reused
  };

  return (
    <div className="bg-slate-800 rounded-lg border border-slate-700 p-6 mb-8 shadow-xl">
      <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
        <Film className="text-indigo-400" /> Create New Jobs
      </h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        
        {/* Input Type & Model Selection */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">Input Type</label>
            <div className="flex bg-slate-900 rounded-lg p-1 border border-slate-700">
              <button
                type="button"
                onClick={() => setInputType(InputType.IMAGE)}
                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md text-sm font-medium transition-all ${inputType === InputType.IMAGE ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}
              >
                <ImageIcon size={16} /> Image + Text
              </button>
              <button
                type="button"
                onClick={() => setInputType(InputType.TEXT)}
                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-md text-sm font-medium transition-all ${inputType === InputType.TEXT ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-white'}`}
              >
                <Type size={16} /> Text Only
              </button>
            </div>
          </div>

          <div>
             <label className="block text-sm font-medium text-slate-400 mb-1">Model</label>
             <select 
               value={selectedModel}
               onChange={(e) => setSelectedModel(e.target.value as ModelKey)}
               className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-indigo-500 outline-none"
             >
               {Object.keys(MODEL_MAPPING).map((key) => (
                 <option key={key} value={key}>{key}</option>
               ))}
             </select>
          </div>
        </div>

        {/* Prompt */}
        <div>
          <label className="block text-sm font-medium text-slate-400 mb-1">Prompt</label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe the video you want to generate..."
            rows={3}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
            required
          />
        </div>

        {/* Image Upload (Conditional) */}
        {inputType === InputType.IMAGE && (
           <div className="p-4 border-2 border-dashed border-slate-700 rounded-lg bg-slate-900/50 hover:border-indigo-500 transition-colors">
              <input 
                type="file" 
                accept="image/*" 
                onChange={handleFileChange}
                ref={fileInputRef}
                className="hidden" 
                id="file-upload"
              />
              <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center justify-center gap-2">
                 {imageBase64 ? (
                   <img src={imageBase64} alt="Preview" className="h-32 object-contain rounded-md" />
                 ) : (
                   <>
                     <ImageIcon className="text-slate-500" size={32} />
                     <span className="text-sm text-slate-400">Click to upload reference image</span>
                   </>
                 )}
              </label>
              {imageBase64 && (
                <button 
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    setImageBase64(null);
                    setImageMimeType(null);
                    if (fileInputRef.current) fileInputRef.current.value = '';
                  }}
                  className="mt-2 text-xs text-rose-400 hover:underline w-full text-center"
                >
                  Remove Image
                </button>
              )}
           </div>
        )}

        {/* Settings Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
           <div>
             <label className="block text-sm font-medium text-slate-400 mb-1">Aspect Ratio</label>
             <select 
               value={aspectRatio}
               onChange={(e) => setAspectRatio(e.target.value as AspectRatio)}
               className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white outline-none focus:border-indigo-500"
             >
                {Object.values(AspectRatio).map((ratio) => (
                  <option key={ratio} value={ratio}>{ratio}</option>
                ))}
             </select>
           </div>
           
           <div>
             <label className="block text-sm font-medium text-slate-400 mb-1">Quantity</label>
             <input 
               type="number" 
               min={1} 
               max={50}
               value={quantity}
               onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
               className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white outline-none focus:border-indigo-500"
             />
           </div>

           <div className="flex items-end">
              <button 
                type="submit"
                disabled={disabled || (inputType === InputType.IMAGE && !imageBase64)}
                className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-700 disabled:cursor-not-allowed text-white font-bold py-2 px-4 rounded-lg transition-all flex items-center justify-center gap-2"
              >
                <Plus size={20} />
                Add to Queue
              </button>
           </div>
        </div>
      </form>
    </div>
  );
};
