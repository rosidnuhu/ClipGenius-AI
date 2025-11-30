import React, { useState, useRef } from 'react';
import { Scissors, Youtube, Sparkles, Wand2, ScanFace, UploadCloud, FileVideo, X, CloudOff, ArrowRight } from 'lucide-react';

interface HomeProps {
  onStart: (source: string, type: 'url' | 'file', title?: string, file?: File) => void;
}

export const Home: React.FC<HomeProps> = ({ onStart }) => {
  const [url, setUrl] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [showServerModal, setShowServerModal] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const modalFileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (file) {
      const fileUrl = URL.createObjectURL(file);
      onStart(fileUrl, 'file', file.name, file);
    } else if (url.trim()) {
      // Simulate server check requirement
      setShowServerModal(true);
    }
  };

  const handleModalFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      const fileUrl = URL.createObjectURL(selectedFile);
      // Pass the YouTube URL title if available, or file name
      onStart(fileUrl, 'file', selectedFile.name, selectedFile); 
      setShowServerModal(false);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const selectedFile = e.dataTransfer.files[0];
      if (selectedFile.type.startsWith('video/')) {
        setFile(selectedFile);
        setUrl(''); // Clear URL if file is selected
      }
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setUrl('');
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-950 text-white p-6 relative overflow-hidden">
      
      {/* Background Gradients */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-violet-600/20 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-indigo-600/20 rounded-full blur-[100px] pointer-events-none" />

      <div className="z-10 w-full max-w-3xl flex flex-col items-center text-center space-y-8 animate-fade-in-up">
        
        {/* Logo */}
        <div className="flex items-center space-x-3 mb-4">
          <div className="bg-gradient-to-br from-violet-500 to-fuchsia-500 p-3 rounded-xl shadow-lg shadow-violet-500/20">
            <Scissors className="w-8 h-8 text-white" />
          </div>
        </div>

        {/* Headlines */}
        <div className="space-y-4">
          <h1 className="text-5xl md:text-6xl font-black tracking-tight">
            ClipGenius <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-fuchsia-400">AI</span>
          </h1>
          <p className="text-slate-400 text-lg md:text-xl max-w-xl mx-auto">
            The open-source alternative to OpusClip. <br/>
            Auto-Caption. Auto-Focus. Viral Shorts.
          </p>
        </div>

        {/* Input Box Container */}
        <div className="w-full max-w-xl bg-slate-900/80 border border-slate-700/50 p-6 rounded-2xl shadow-2xl backdrop-blur-sm mt-8">
            <div className="text-left mb-2 text-sm font-semibold text-slate-400 ml-1">Drop a YouTube Link</div>
            
            <form onSubmit={handleSubmit} className="flex flex-col space-y-4">
              {/* URL Input */}
              {!file && (
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Youtube className="h-5 w-5 text-red-500" />
                  </div>
                  <input
                    type="text"
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="w-full pl-12 pr-4 py-4 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/50 transition-all"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                  />
                </div>
              )}

              {/* Divider */}
              {!file && (
                <div className="flex items-center space-x-2 text-xs text-slate-600 uppercase font-bold tracking-wider">
                  <div className="h-px bg-slate-800 flex-1" />
                  <span>OR</span>
                  <div className="h-px bg-slate-800 flex-1" />
                </div>
              )}

              {/* File Upload Area */}
              <div 
                className={`relative border-2 border-dashed rounded-xl transition-all duration-200 cursor-pointer overflow-hidden ${
                  isDragging 
                    ? 'border-violet-500 bg-violet-500/10' 
                    : file 
                      ? 'border-violet-500/50 bg-slate-950' 
                      : 'border-slate-700 hover:border-slate-500 hover:bg-slate-800/30'
                }`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => !file && fileInputRef.current?.click()}
              >
                <input 
                  type="file" 
                  ref={fileInputRef}
                  className="hidden" 
                  accept="video/*"
                  onChange={handleFileSelect}
                />
                
                {file ? (
                  <div className="p-4 flex items-center justify-between">
                    <div className="flex items-center space-x-3 overflow-hidden">
                      <div className="w-10 h-10 rounded-lg bg-violet-500/20 flex items-center justify-center flex-shrink-0">
                        <FileVideo className="w-5 h-5 text-violet-400" />
                      </div>
                      <div className="text-left overflow-hidden">
                        <p className="text-sm font-bold text-slate-200 truncate max-w-[200px]">{file.name}</p>
                        <p className="text-xs text-slate-500">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                      </div>
                    </div>
                    <button 
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setFile(null);
                        if (fileInputRef.current) fileInputRef.current.value = '';
                      }}
                      className="p-2 hover:bg-red-500/20 rounded-full group/remove transition-colors"
                    >
                      <X className="w-4 h-4 text-slate-500 group-hover/remove:text-red-400" />
                    </button>
                  </div>
                ) : (
                  <div className="py-8 flex flex-col items-center justify-center space-y-2">
                    <UploadCloud className={`w-8 h-8 ${isDragging ? 'text-violet-400' : 'text-slate-500'}`} />
                    <div className="text-sm font-medium text-slate-400">
                      {isDragging ? 'Drop video here' : 'Click to Upload Video'}
                    </div>
                    <p className="text-xs text-slate-600">MP4, MOV up to 50MB</p>
                  </div>
                )}
              </div>

              <button 
                type="submit"
                disabled={!url && !file}
                className={`w-full font-bold py-4 rounded-xl transition-all shadow-lg flex items-center justify-center space-x-2 transform active:scale-[0.98] ${
                  url || file 
                    ? 'bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white shadow-violet-900/20' 
                    : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                }`}
              >
                <span>Get Clips for Free</span>
                <Sparkles className="w-5 h-5" />
              </button>
            </form>
        </div>

        {/* Feature Pills */}
        <div className="flex flex-wrap justify-center gap-4 mt-8 opacity-70">
          <div className="flex items-center space-x-2 bg-slate-900/50 px-4 py-2 rounded-full border border-slate-800 text-xs font-medium text-violet-300">
            <Wand2 className="w-3 h-3" />
            <span>Fast AI Analysis</span>
          </div>
          <div className="flex items-center space-x-2 bg-slate-900/50 px-4 py-2 rounded-full border border-slate-800 text-xs font-medium text-violet-300">
            <Scissors className="w-3 h-3" />
            <span>Auto Captions</span>
          </div>
          <div className="flex items-center space-x-2 bg-slate-900/50 px-4 py-2 rounded-full border border-slate-800 text-xs font-medium text-violet-300">
            <ScanFace className="w-3 h-3" />
            <span>Face Focus</span>
          </div>
        </div>
      </div>

      {/* SERVER REQUIRED MODAL */}
      {showServerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl relative">
            
            {/* Header */}
            <div className="bg-gradient-to-r from-red-900/50 to-red-600/20 p-6 border-b border-red-900/50 flex items-start space-x-4">
               <div className="p-3 bg-red-500/20 rounded-xl">
                 <CloudOff className="w-6 h-6 text-red-400" />
               </div>
               <div>
                  <h3 className="text-lg font-bold text-white">Download Server Required</h3>
                  <p className="text-sm text-red-200/80 mt-1 leading-snug">
                    Direct YouTube downloading is blocked by browser security (CORS).
                  </p>
               </div>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6">
              <p className="text-slate-300 text-sm">
                To proceed with the demo, please select the video file from your computer manually.
              </p>

              <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 flex flex-col space-y-2">
                 <span className="text-xs font-bold text-slate-500 uppercase">Target Video</span>
                 <div className="flex items-center space-x-2 text-violet-300 text-sm truncate">
                    <Youtube className="w-4 h-4 text-red-500 flex-shrink-0" />
                    <span className="truncate">{url}</span>
                 </div>
              </div>

              <div 
                onClick={() => modalFileInputRef.current?.click()}
                className="group cursor-pointer p-6 border-2 border-dashed border-violet-500/50 hover:border-violet-500 bg-violet-500/5 hover:bg-violet-500/10 rounded-xl flex flex-col items-center justify-center space-y-3 transition-all"
              >
                <input 
                  type="file" 
                  ref={modalFileInputRef}
                  className="hidden" 
                  accept="video/*"
                  onChange={handleModalFileSelect}
                />
                <div className="w-12 h-12 rounded-full bg-violet-500 text-white flex items-center justify-center shadow-lg shadow-violet-500/30 group-hover:scale-110 transition-transform">
                  <UploadCloud className="w-6 h-6" />
                </div>
                <div className="text-center">
                  <span className="block font-bold text-white group-hover:text-violet-300 transition-colors">Click to Select File</span>
                  <span className="text-xs text-slate-500">Choose file from your PC</span>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="bg-slate-950 p-4 flex justify-between items-center border-t border-slate-800">
               <button 
                 onClick={() => setShowServerModal(false)}
                 className="text-slate-500 hover:text-white text-sm font-medium px-4 py-2"
               >
                 Cancel
               </button>
               <button 
                 onClick={() => modalFileInputRef.current?.click()}
                 className="bg-white text-slate-900 hover:bg-slate-200 px-4 py-2 rounded-lg text-sm font-bold flex items-center space-x-2 transition-colors"
               >
                 <span>Select File</span>
                 <ArrowRight className="w-4 h-4" />
               </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};