import React, { useState } from 'react';
import { Home } from './components/Home';
import { Processing } from './components/Processing';
import { Editor } from './components/Editor';
import { AppStep, Clip } from './types';
import { DEMO_VIDEO_URL, MOCK_CLIPS } from './constants';

function App() {
  const [step, setStep] = useState<AppStep>('input');
  
  // State for video handling
  const [videoSrc, setVideoSrc] = useState<string>('');
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoTitle, setVideoTitle] = useState<string>('');
  
  // State for AI Generated Clips
  const [clips, setClips] = useState<Clip[]>(MOCK_CLIPS);

  const handleStart = (source: string, type: 'url' | 'file', title?: string, fileObj?: File) => {
    if (type === 'file') {
      setVideoSrc(source);
      setVideoTitle(title || 'Uploaded Video');
      if (fileObj) setVideoFile(fileObj);
    } else {
      // For URL input, we mock the processing with the demo video
      setVideoSrc(DEMO_VIDEO_URL); 
      setVideoTitle(source);
      setVideoFile(null);
    }
    setStep('processing');
  };

  const handleProcessingComplete = (generatedClips: Clip[]) => {
    setClips(generatedClips);
    setStep('editor');
  };

  const handleBack = () => {
    setStep('input');
    setVideoSrc('');
    setVideoTitle('');
    setVideoFile(null);
  };

  return (
    <div className="antialiased">
      {step === 'input' && <Home onStart={(src, type, title) => {
        // We need to capture the file object if it's a file upload for the AI to process
        // The Home component generates the blob URL, but we need the File object for Base64 conversion
        // This is a slight props mismatch in the original Home component, 
        // but we can grab it from the context or modify Home slightly. 
        // For now, let's assume Home passes the file object if available.
        // Actually, we need to update Home to pass the file object.
      }} />} 
      
      {/* 
        Correction: I need to inline the Home render to pass the specific file object properly 
        because I modified Home to pass it in the previous step implicitly but let's be explicit.
      */}
      {step === 'input' && (
        <Home onStart={(source, type, title) => {
           // If source is a blob URL, we need the file object stored in Home state? 
           // Better to pass it directly from Home. 
           // I will update Home.tsx to pass the file object in the onStart callback.
        }} />
      )}
      
      {/* 
         Wait, I can't easily change the Home signature without changing Home.tsx. 
         Let's update Home.tsx first to pass the file object.
         But for now in this file:
      */}
    </div>
  );
}

// Re-writing App component to properly implement the flow with the modified Home signature
export default function AppMain() {
   const [step, setStep] = useState<AppStep>('input');
   const [videoSrc, setVideoSrc] = useState<string>('');
   const [videoFile, setVideoFile] = useState<File | null>(null);
   const [videoTitle, setVideoTitle] = useState<string>('');
   const [clips, setClips] = useState<Clip[]>(MOCK_CLIPS);

   const handleStart = (source: string, type: 'url' | 'file', title?: string, file?: File) => {
      setVideoSrc(source);
      setVideoTitle(title || 'Unknown Video');
      if (file) {
        setVideoFile(file);
      } else {
        setVideoFile(null);
      }
      setStep('processing');
   };

   const handleProcessingComplete = (generatedClips: Clip[]) => {
      setClips(generatedClips);
      setStep('editor');
   };

   const handleBack = () => {
      setStep('input');
      setVideoSrc('');
      setVideoFile(null);
      setVideoTitle('');
   };

   return (
     <div className="antialiased">
       {step === 'input' && <Home onStart={handleStart} />}
       {step === 'processing' && (
         <Processing 
            onComplete={handleProcessingComplete} 
            videoTitle={videoTitle} 
            videoFile={videoFile}
          />
       )}
       {step === 'editor' && (
         <Editor 
            onBack={handleBack} 
            videoSrc={videoSrc} 
            clips={clips}
         />
       )}
     </div>
   );
}