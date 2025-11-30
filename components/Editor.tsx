import React, { useState, useRef, useEffect } from 'react';
import { 
  ArrowLeft, Download, Play, Pause, 
  Type, Image as ImageIcon, Layout, Settings, 
  Mic, AlignCenter, AlignLeft, AlignRight,
  Maximize2, ZoomIn, ScanFace
} from 'lucide-react';
import { Clip, CaptionStyle, FONT_MAP } from '../types';

interface EditorProps {
  onBack: () => void;
  videoSrc: string;
  clips: Clip[];
}

interface CameraConfig {
  autoTrack: boolean;
  position: 'left' | 'center' | 'right';
  zoom: number; // 1 to 2
}

export const Editor: React.FC<EditorProps> = ({ onBack, videoSrc, clips }) => {
  const [selectedClip, setSelectedClip] = useState<Clip>(clips[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  
  // Content State
  const [channelName, setChannelName] = useState<string>('');
  const [captionText, setCaptionText] = useState(selectedClip.transcript);
  
  // Style State
  const [style, setStyle] = useState<CaptionStyle>({
    fontFamily: 'Modern',
    fontSize: 24,
    textColor: '#ffffff',
    backgroundColor: 'none', // Changed default to look cleaner
    yPosition: 75,
  });

  // Camera State
  const [camera, setCamera] = useState<CameraConfig>({
    autoTrack: true,
    position: 'center',
    zoom: 1
  });

  useEffect(() => {
    setCaptionText(selectedClip.transcript);
    setIsPlaying(false);
    if(videoRef.current) {
        videoRef.current.currentTime = selectedClip.startTime || 0;
        videoRef.current.pause();
    }
  }, [selectedClip]);

  const handleTimeUpdate = () => {
      if (videoRef.current && selectedClip.endTime) {
          if (videoRef.current.currentTime >= selectedClip.endTime) {
              videoRef.current.currentTime = selectedClip.startTime || 0;
              videoRef.current.play();
          }
      }
  };

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) videoRef.current.pause();
      else videoRef.current.play();
      setIsPlaying(!isPlaying);
    }
  };

  const handleExport = async () => {
    const fileName = `clipgenius_${selectedClip.title.replace(/\s+/g, '_').toLowerCase()}.mp4`;
    try {
        if ('showSaveFilePicker' in window) {
            const handle = await (window as any).showSaveFilePicker({
                suggestedName: fileName,
                types: [{
                    description: 'MP4 Video File',
                    accept: { 'video/mp4': ['.mp4'] },
                }],
            });
            const writable = await handle.createWritable();
            const response = await fetch(videoSrc);
            const blob = await response.blob();
            await writable.write(blob);
            await writable.close();
        } else {
            const a = document.createElement('a');
            a.href = videoSrc;
            a.download = fileName;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        }
        setShowExportModal(false);
    } catch (err) {
        console.error('Export failed:', err);
    }
  };

  // Calculate object-position for simulated camera movement
  const getVideoStyle = () => {
    let xPos = '50%';
    if (camera.position === 'left') xPos = '20%';
    if (camera.position === 'right') xPos = '80%';
    
    return {
      objectPosition: `${xPos} center`,
      transform: `scale(${camera.zoom})`,
      transition: 'all 0.5s ease-in-out'
    };
  };

  return (
    <div className="flex h-screen bg-slate-950 text-white overflow-hidden font-sans">
      
      {/* LEFT SIDEBAR: Clips List */}
      <div className="w-80 border-r border-slate-800 flex flex-col bg-slate-900/50 z-20 flex-shrink-0">
        <div className="p-4 border-b border-slate-800 flex items-center space-x-2">
            <button onClick={onBack} className="p-2 hover:bg-slate-800 rounded-lg transition text-slate-400 hover:text-white">
                <ArrowLeft className="w-5 h-5" />
            </button>
            <h2 className="font-bold text-sm tracking-wide flex items-center space-x-2">
               <span className="w-2 h-2 rounded-full bg-violet-500 animate-pulse"></span>
               <span>Projects</span>
            </h2>
            <div className="flex-grow"></div>
            <div className="text-[10px] font-bold bg-gradient-to-r from-violet-600 to-indigo-600 px-2 py-1 rounded text-white">
                ClipGenius Editor
            </div>
        </div>
        
        <div className="flex-1 overflow-hidden flex flex-col">
            <div className="p-4 pb-2">
               <h3 className="text-[11px] font-black text-slate-500 uppercase tracking-widest">Clips Found</h3>
            </div>
            <div className="flex-1 overflow-y-auto px-4 space-y-3 pb-8 scrollbar-thin scrollbar-thumb-slate-700">
                {clips.map((clip) => (
                    <div 
                        key={clip.id}
                        onClick={() => setSelectedClip(clip)}
                        className={`group relative p-3 rounded-xl cursor-pointer border transition-all duration-200 ${
                            selectedClip.id === clip.id 
                            ? 'bg-slate-800/80 border-violet-500 ring-1 ring-violet-500/50 shadow-lg shadow-violet-900/20' 
                            : 'bg-slate-900/40 border-slate-800 hover:border-slate-700 hover:bg-slate-800/60'
                        }`}
                    >
                        <div className="flex justify-between items-center mb-2">
                             <div className={`px-2 py-0.5 rounded text-[10px] font-black tracking-wider uppercase ${
                                clip.score >= 90 
                                ? 'bg-green-500 text-slate-950' 
                                : clip.score >= 80 
                                  ? 'bg-blue-500 text-white' 
                                  : 'bg-slate-600 text-slate-300'
                            }`}>
                                Score: {clip.score}
                            </div>
                            <span className="text-[10px] font-mono text-slate-500">{clip.duration}</span>
                        </div>
                        <h4 className="font-bold text-sm mb-1 leading-snug text-slate-100 line-clamp-2 group-hover:text-violet-200 transition-colors">
                            {clip.title}
                        </h4>
                        <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed opacity-70">
                            {clip.transcript}
                        </p>
                    </div>
                ))}
            </div>
        </div>
      </div>

      {/* CENTER: Video Canvas */}
      <div className="flex-1 bg-[#0a0a0a] relative flex items-center justify-center p-8 overflow-hidden">
         
         {/* Top Action Bar */}
         <div className="absolute top-6 right-8 z-30 flex space-x-3">
             <button 
                onClick={() => setShowExportModal(true)}
                className="bg-white hover:bg-slate-200 text-black px-6 py-2.5 rounded-full font-bold text-sm flex items-center space-x-2 shadow-[0_0_20px_rgba(255,255,255,0.1)] transition-all transform active:scale-95"
             >
                 <span>Export Short</span>
                 <Download className="w-4 h-4" />
             </button>
         </div>

         {/* Phone Frame */}
         <div className="relative h-[85vh] aspect-[9/16] bg-black rounded-[2rem] overflow-hidden shadow-2xl border-[6px] border-slate-900 ring-1 ring-slate-800">
            
            {/* Video Layer */}
            <video 
                ref={videoRef}
                src={videoSrc}
                className="w-full h-full object-cover"
                style={getVideoStyle()}
                loop={!selectedClip.endTime} 
                playsInline
                onClick={togglePlay}
                onTimeUpdate={handleTimeUpdate}
            />
            
            {/* Play Button Overlay */}
            {!isPlaying && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-[1px] cursor-pointer transition-all hover:bg-black/30" onClick={togglePlay}>
                    <div className="w-16 h-16 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center border border-white/20 shadow-xl group">
                        <Play className="w-8 h-8 text-white fill-white ml-1 group-hover:scale-110 transition-transform" />
                    </div>
                </div>
            )}

            {/* Simulated Safe Zones */}
            <div className="absolute top-0 left-0 w-full p-4 flex justify-between pointer-events-none opacity-30">
                <div className="w-8 h-1 bg-white rounded-full shadow-lg"></div>
                <div className="w-8 h-1 bg-white rounded-full shadow-lg"></div>
                <div className="w-8 h-1 bg-white rounded-full shadow-lg"></div>
            </div>

            {/* Elements Layer: Channel Name */}
            {channelName && (
                <div className="absolute top-24 left-0 w-full flex justify-center pointer-events-none z-20 animate-fade-in-up">
                    <div className="bg-white/90 text-black px-4 py-1.5 rounded-full text-xs font-bold shadow-xl flex items-center space-x-2 transform scale-110">
                         <span className="uppercase text-[10px] tracking-wider text-red-600">Subscribe</span>
                         <div className="w-1 h-1 bg-slate-300 rounded-full"></div>
                         <span>{channelName}</span>
                    </div>
                </div>
            )}

            {/* Captions Layer */}
            <div 
                className="absolute w-full px-6 text-center pointer-events-none transition-all duration-300 flex justify-center"
                style={{ top: `${style.yPosition}%` }}
            >
                <div 
                    className={`${FONT_MAP[style.fontFamily]} relative transition-all duration-300`}
                    style={{ 
                        fontSize: `${style.fontSize}px`,
                        color: style.textColor,
                        textShadow: '0 2px 8px rgba(0,0,0,0.6)',
                        lineHeight: 1.4
                    }}
                >
                    <span 
                        className="px-2 py-1 rounded-lg decoration-clone"
                        style={{ backgroundColor: style.backgroundColor === 'none' ? 'transparent' : style.backgroundColor }}
                    >
                        {captionText}
                    </span>
                </div>
            </div>
         </div>
      </div>

      {/* RIGHT SIDEBAR: Editor Tools */}
      <div className="w-80 bg-slate-900 border-l border-slate-800 flex flex-col z-20 flex-shrink-0 overflow-hidden">
         <div className="p-4 border-b border-slate-800 bg-slate-900 z-10">
             <h3 className="font-bold text-sm flex items-center space-x-2 text-white">
                 <Settings className="w-4 h-4 text-violet-400" />
                 <span>Editor Tools</span>
             </h3>
         </div>

         <div className="flex-1 overflow-y-auto p-5 space-y-8 scrollbar-thin scrollbar-thumb-slate-700">
             
             {/* 1. ADD ELEMENTS */}
             <div className="space-y-3">
                 <div className="flex items-center space-x-2 text-[10px] font-black text-slate-500 uppercase tracking-wider">
                    <Layout className="w-3 h-3" />
                    <span>Add Elements</span>
                 </div>
                 <div className="grid grid-cols-2 gap-3">
                     <button className="flex flex-col items-center justify-center p-4 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl transition-all group">
                         <div className="w-8 h-8 rounded-full bg-violet-500/20 text-violet-400 flex items-center justify-center mb-2 group-hover:bg-violet-500 group-hover:text-white transition-colors">
                             <Type className="w-4 h-4" />
                         </div>
                         <span className="text-xs font-bold text-slate-300">Add Text</span>
                     </button>
                     <button className="flex flex-col items-center justify-center p-4 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl transition-all group">
                         <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-2 group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                             <ImageIcon className="w-4 h-4" />
                         </div>
                         <span className="text-xs font-bold text-slate-300">Add Image/GIF</span>
                     </button>
                 </div>
                 {/* Text Content Input specific for "Channel" use case */}
                 <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 mt-2">
                     <label className="text-[10px] text-slate-500 font-bold mb-1 block">TEXT CONTENT</label>
                     <input 
                        type="text" 
                        placeholder="Subscribe | Channel Name"
                        value={channelName}
                        onChange={(e) => setChannelName(e.target.value)}
                        className="w-full bg-slate-900 border-none rounded-lg text-xs p-2 text-white focus:ring-1 focus:ring-violet-500"
                     />
                 </div>
             </div>

             {/* 2. EDIT CAPTION */}
             <div className="space-y-3">
                 <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-2 text-[10px] font-black text-slate-500 uppercase tracking-wider">
                        <Type className="w-3 h-3" />
                        <span>Edit Caption</span>
                    </div>
                    {/* Audio Sync Visual */}
                    <div className="flex items-center space-x-1.5 bg-slate-950 px-2 py-1 rounded text-[10px] border border-slate-800" title="Synced with audio">
                        <Mic className="w-3 h-3 text-green-500" />
                        <span className="text-slate-400 font-medium">Auto-Synced</span>
                    </div>
                 </div>
                 
                 <div className="relative group">
                    <textarea 
                        value={captionText}
                        onChange={(e) => setCaptionText(e.target.value)}
                        className="w-full h-24 bg-slate-950 border border-slate-700 rounded-xl p-3 text-sm text-slate-200 focus:ring-2 focus:ring-violet-600 focus:outline-none resize-none leading-relaxed transition-all group-hover:border-slate-600"
                    />
                 </div>
             </div>

             {/* 3. CAMERA CONTROL */}
             <div className="space-y-4">
                 <div className="flex justify-between items-center">
                    <div className="flex items-center space-x-2 text-[10px] font-black text-slate-500 uppercase tracking-wider">
                        <ScanFace className="w-3 h-3" />
                        <span>Camera Control</span>
                    </div>
                    <button 
                        onClick={() => setCamera(prev => ({...prev, autoTrack: !prev.autoTrack}))}
                        className={`text-[10px] px-2 py-0.5 rounded font-bold transition-colors ${camera.autoTrack ? 'bg-violet-500 text-white' : 'bg-slate-800 text-slate-500'}`}
                    >
                        Auto-Track: {camera.autoTrack ? 'ON' : 'OFF'}
                    </button>
                 </div>

                 <div className="bg-slate-800/50 p-1 rounded-xl flex space-x-1 border border-slate-800">
                     <button 
                        onClick={() => setCamera(prev => ({...prev, position: 'left'}))}
                        className={`flex-1 py-2 rounded-lg flex items-center justify-center transition-all ${camera.position === 'left' ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-500 hover:text-slate-300'}`}
                     >
                         <AlignLeft className="w-4 h-4" />
                     </button>
                     <button 
                        onClick={() => setCamera(prev => ({...prev, position: 'center'}))}
                        className={`flex-1 py-2 rounded-lg flex items-center justify-center transition-all ${camera.position === 'center' ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-500 hover:text-slate-300'}`}
                     >
                         <AlignCenter className="w-4 h-4" />
                     </button>
                     <button 
                        onClick={() => setCamera(prev => ({...prev, position: 'right'}))}
                        className={`flex-1 py-2 rounded-lg flex items-center justify-center transition-all ${camera.position === 'right' ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-500 hover:text-slate-300'}`}
                     >
                         <AlignRight className="w-4 h-4" />
                     </button>
                 </div>
                 
                 <div className="space-y-2">
                     <div className="flex justify-between text-[10px] text-slate-500 font-bold">
                        <span className="flex items-center space-x-1"><Maximize2 className="w-3 h-3"/> <span>ZOOM / FIT</span></span>
                        <span>{Math.round(camera.zoom * 100)}%</span>
                     </div>
                     <input 
                        type="range" 
                        min="1" 
                        max="2" 
                        step="0.1"
                        value={camera.zoom}
                        onChange={(e) => setCamera(prev => ({...prev, zoom: parseFloat(e.target.value)}))}
                        className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-violet-600"
                     />
                 </div>
             </div>

             {/* 4. STYLE (Reorganized) */}
             <div className="space-y-4">
                 <div className="flex items-center space-x-2 text-[10px] font-black text-slate-500 uppercase tracking-wider">
                     <Settings className="w-3 h-3" />
                     <span>Style</span>
                 </div>
                 
                 {/* Font Family Pills */}
                 <div className="flex flex-wrap gap-2">
                     {(Object.keys(FONT_MAP) as Array<keyof typeof FONT_MAP>).map((font) => (
                         <button
                            key={font}
                            onClick={() => setStyle({...style, fontFamily: font})}
                            className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition-all ${
                                style.fontFamily === font 
                                ? 'bg-white text-black border-white' 
                                : 'bg-transparent border-slate-700 text-slate-400 hover:border-slate-500'
                            }`}
                         >
                             {font}
                         </button>
                     ))}
                 </div>

                 <div className="grid grid-cols-2 gap-4">
                     {/* Color */}
                    <div className="space-y-2">
                        <label className="text-[10px] text-slate-500 font-bold">COLOR</label>
                        <div className="flex gap-2">
                            {['#ffffff', '#fbbf24', '#10b981'].map(color => (
                                <button 
                                key={color}
                                onClick={() => setStyle({...style, textColor: color})}
                                className={`w-6 h-6 rounded-full ring-2 ring-offset-2 ring-offset-slate-900 transition-all ${style.textColor === color ? 'ring-slate-400 scale-110' : 'ring-transparent hover:scale-105'}`}
                                style={{ backgroundColor: color }}
                                />
                            ))}
                        </div>
                    </div>
                    {/* Background */}
                    <div className="space-y-2">
                        <label className="text-[10px] text-slate-500 font-bold">BG COLOR</label>
                        <div className="flex gap-2">
                            {['none', '#000000', '#ffffff'].map(bg => (
                                <button 
                                key={bg}
                                onClick={() => setStyle({...style, backgroundColor: bg})}
                                className={`w-6 h-6 rounded border border-slate-700 flex items-center justify-center transition-all ${style.backgroundColor === bg ? 'border-violet-500' : ''}`}
                                style={{ backgroundColor: bg === 'none' ? 'transparent' : bg }}
                                >
                                    {bg === 'none' && <div className="w-full h-[1px] bg-red-500 transform rotate-45"></div>}
                                </button>
                            ))}
                        </div>
                    </div>
                 </div>

                 {/* Size & Position */}
                 <div className="space-y-3 pt-2 border-t border-slate-800">
                    <div className="space-y-2">
                        <div className="flex justify-between text-[10px] text-slate-500 font-bold">
                            <span>SIZE</span>
                            <span>{style.fontSize}px</span>
                        </div>
                        <input 
                            type="range" 
                            min="16" 
                            max="64" 
                            value={style.fontSize}
                            onChange={(e) => setStyle({...style, fontSize: parseInt(e.target.value)})}
                            className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-violet-600"
                        />
                    </div>
                    
                    <div className="space-y-2">
                        <div className="flex justify-between text-[10px] text-slate-500 font-bold">
                            <span>VERTICAL POS</span>
                            <span>{style.yPosition}%</span>
                        </div>
                        <input 
                            type="range" 
                            min="10" 
                            max="90" 
                            value={style.yPosition}
                            onChange={(e) => setStyle({...style, yPosition: parseInt(e.target.value)})}
                            className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-violet-600"
                        />
                    </div>
                 </div>

             </div>
         </div>
      </div>

      {/* EXPORT MODAL */}
      {showExportModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fade-in">
              <div className="bg-slate-900 border border-slate-700 rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl transform scale-100">
                  <div className="p-6 border-b border-slate-800">
                      <h3 className="text-xl font-bold text-white">Export Settings</h3>
                      <p className="text-slate-400 text-xs mt-1">Ready to download your viral clip?</p>
                  </div>
                  <div className="p-6 space-y-6">
                      <div className="space-y-3">
                          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Quality</label>
                          <div className="grid grid-cols-2 gap-3">
                              <button className="py-3 border border-slate-700 rounded-xl text-sm font-medium hover:bg-slate-800 text-slate-400 transition-colors">720p (Fast)</button>
                              <button className="py-3 bg-violet-600 border border-violet-500 rounded-xl text-sm font-bold text-white shadow-lg shadow-violet-900/40">1080p (HD)</button>
                          </div>
                      </div>
                      <div className="space-y-3">
                          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Format</label>
                          <div className="grid grid-cols-2 gap-3">
                              <button className="py-3 border border-slate-700 rounded-xl text-sm font-medium hover:bg-slate-800 text-slate-400 transition-colors">WebM</button>
                              <button className="py-3 bg-slate-800 border border-slate-600 rounded-xl text-sm font-bold text-white hover:bg-slate-700 transition-colors">MP4</button>
                          </div>
                      </div>
                  </div>
                  <div className="p-4 bg-slate-950 flex space-x-3">
                      <button 
                        onClick={() => setShowExportModal(false)}
                        className="flex-1 py-3 text-slate-400 font-bold hover:text-white transition"
                      >
                          Cancel
                      </button>
                      <button 
                        onClick={handleExport}
                        className="flex-[2] bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 py-3 rounded-xl font-bold text-white shadow-lg shadow-violet-900/20 active:scale-95 transition-all"
                      >
                          Start Export
                      </button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};