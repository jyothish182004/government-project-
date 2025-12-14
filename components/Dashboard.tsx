import React, { useState, useRef, useEffect } from 'react';
import { VideoUploader } from './VideoUploader';
import { EventLog } from './EventLog';
import { geminiService } from '../services/geminiService';
import { extractFramesFromVideo } from '../services/videoProcessor';
import { DetectedEvent, IncidentStatus, AnalysisResult } from '../types';
import { MapPin, Download, RefreshCw, Shield, AlertCircle, FileText, Calendar, Camera } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStage, setProcessingStage] = useState("");
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [currentEvents, setCurrentEvents] = useState<DetectedEvent[]>([]);
  const videoRef = useRef<HTMLVideoElement>(null);

  const handleFileSelect = async (file: File) => {
    setVideoFile(file);
    const url = URL.createObjectURL(file);
    setVideoUrl(url);
    setIsProcessing(true);
    setAnalysisResult(null);
    setCurrentEvents([]);

    try {
      setProcessingStage("Extracting video frames...");
      // Extract frames (1 frame every 2 seconds, max 20 frames for demo speed)
      const { base64Images, timestamps } = await extractFramesFromVideo(file, 2, 20);

      setProcessingStage("AI Analysis in progress (Gemini 2.5)...");
      const result = await geminiService.analyzeVideoFrames(base64Images, timestamps);
      
      setAnalysisResult(result);
      setCurrentEvents(result.events);
    } catch (error) {
      console.error("Processing failed", error);
      alert("Analysis failed. Please try again. Ensure API key is set.");
    } finally {
      setIsProcessing(false);
      setProcessingStage("");
    }
  };

  const handleEventClick = (timestamp: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = timestamp;
      videoRef.current.play();
    }
  };

  const handleStatusUpdate = (id: string, status: IncidentStatus) => {
    setCurrentEvents(prev => prev.map(evt => 
      evt.id === id ? { ...evt, status } : evt
    ));
  };

  const handleReset = () => {
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    setVideoFile(null);
    setVideoUrl(null);
    setAnalysisResult(null);
    setCurrentEvents([]);
  };

  const handleDownload = () => {
    if (videoUrl) {
      const a = document.createElement('a');
      a.href = videoUrl;
      a.download = `evidence-case-${Date.now()}.mp4`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  // Cleanup URL on unmount
  useEffect(() => {
    return () => {
      if (videoUrl) URL.revokeObjectURL(videoUrl);
    };
  }, []);

  return (
    <div className="flex flex-col h-screen bg-slate-950 text-slate-100 overflow-hidden font-sans">
      {/* Header */}
      <header className="h-16 bg-slate-900 border-b border-slate-800 flex items-center justify-between px-6 z-20 shadow-lg flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="bg-primary-600 p-2 rounded-lg shadow-lg shadow-blue-500/20">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white">SENTINEL AI</h1>
            <p className="text-xs text-primary-400 font-mono tracking-wider">POLICE SURVEILLANCE DASHBOARD</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-slate-800 rounded-full text-xs font-mono text-slate-400 border border-slate-700">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
            SYSTEM ONLINE
          </div>
          <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center">
            <span className="font-bold text-xs">OFF</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left / Main Section */}
        <div className="flex-1 flex flex-col min-w-0 bg-slate-950">
          
          {/* Action Bar */}
          <div className="h-14 border-b border-slate-800 bg-slate-900/50 flex items-center px-6 justify-between flex-shrink-0">
            <div className="flex items-center gap-4">
               <div className="flex items-center gap-2 text-slate-400 text-sm">
                  <Camera className="w-4 h-4" />
                  <span className="font-mono">CAM-042 (District 9)</span>
               </div>
               <div className="h-4 w-px bg-slate-700"></div>
               <div className="flex items-center gap-2 text-slate-400 text-sm">
                  <Calendar className="w-4 h-4" />
                  <span className="font-mono">{new Date().toLocaleDateString()}</span>
               </div>
            </div>

            {videoFile && (
              <div className="flex items-center gap-2">
                <button 
                  onClick={handleDownload}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium transition-colors border border-slate-700"
                >
                  <Download className="w-4 h-4" />
                  Evidence
                </button>
                <button 
                  onClick={handleReset}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-slate-800 hover:bg-red-900/30 text-slate-200 hover:text-red-400 text-sm font-medium transition-colors border border-slate-700 hover:border-red-800"
                >
                  <RefreshCw className="w-4 h-4" />
                  Reset
                </button>
              </div>
            )}
          </div>

          {/* Video Area */}
          <div className="flex-1 p-6 overflow-y-auto">
            {!videoUrl ? (
               <VideoUploader 
                 onFileSelect={handleFileSelect} 
                 isProcessing={isProcessing}
                 processingStage={processingStage}
               />
            ) : (
              <div className="flex flex-col gap-6 h-full">
                {/* Video Player Container */}
                <div className="relative w-full bg-black rounded-lg overflow-hidden border border-slate-700 shadow-2xl flex-shrink-0" style={{ maxHeight: '60vh' }}>
                  <video 
                    ref={videoRef}
                    src={videoUrl} 
                    controls 
                    className="w-full h-full object-contain mx-auto"
                  />
                  
                  {/* Overlay for status */}
                  <div className="absolute top-4 right-4 flex flex-col gap-2">
                    <div className="bg-black/60 backdrop-blur-sm text-white text-xs px-2 py-1 rounded font-mono border border-white/10">
                      LIVE FEED ARCHIVE
                    </div>
                  </div>
                </div>

                {/* Analysis Summary & Map Row */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-[200px]">
                  
                  {/* Analysis Summary */}
                  <div className="lg:col-span-2 bg-slate-900 rounded-lg border border-slate-800 p-5">
                    <div className="flex items-center gap-2 mb-4">
                      <FileText className="w-5 h-5 text-primary-500" />
                      <h3 className="font-semibold text-white">AI Situation Report</h3>
                    </div>
                    {analysisResult ? (
                      <div className="space-y-4">
                         <div className="p-4 bg-slate-800/50 rounded border border-slate-700/50">
                           <p className="text-slate-300 leading-relaxed">
                             <span className="text-primary-400 font-bold">SUMMARY: </span>
                             {analysisResult.summary}
                           </p>
                         </div>
                         <div className="grid grid-cols-3 gap-4">
                           <div className="bg-slate-950 p-3 rounded border border-slate-800 text-center">
                              <div className="text-2xl font-bold text-white mb-1">{currentEvents.length}</div>
                              <div className="text-xs text-slate-500 uppercase tracking-wider">Events Detected</div>
                           </div>
                           <div className="bg-slate-950 p-3 rounded border border-slate-800 text-center">
                              <div className="text-2xl font-bold text-red-500 mb-1">
                                {currentEvents.filter(e => e.confidence === 'High').length}
                              </div>
                              <div className="text-xs text-slate-500 uppercase tracking-wider">High Priority</div>
                           </div>
                           <div className="bg-slate-950 p-3 rounded border border-slate-800 text-center">
                              <div className="text-2xl font-bold text-yellow-500 mb-1">
                                {currentEvents.filter(e => e.status === IncidentStatus.NEW).length}
                              </div>
                              <div className="text-xs text-slate-500 uppercase tracking-wider">Unresolved</div>
                           </div>
                         </div>
                      </div>
                    ) : (
                      <div className="h-full flex items-center justify-center text-slate-600">
                        <p>Waiting for analysis...</p>
                      </div>
                    )}
                  </div>

                  {/* Mini Map */}
                  <div className="bg-slate-900 rounded-lg border border-slate-800 p-5 flex flex-col">
                    <div className="flex items-center gap-2 mb-4">
                      <MapPin className="w-5 h-5 text-primary-500" />
                      <h3 className="font-semibold text-white">Incident Location</h3>
                    </div>
                    <div className="flex-1 bg-slate-950 rounded border border-slate-800 relative overflow-hidden group">
                      {/* Stylized Map Placeholder */}
                      <div className="absolute inset-0 opacity-40 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:16px_16px]"></div>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="relative">
                          <div className="w-4 h-4 bg-red-500 rounded-full animate-ping absolute"></div>
                          <div className="w-4 h-4 bg-red-600 rounded-full relative border-2 border-white z-10 shadow-lg shadow-red-500/50"></div>
                        </div>
                      </div>
                      <div className="absolute bottom-2 left-2 right-2 bg-slate-900/90 backdrop-blur text-xs p-2 rounded border border-slate-700">
                        <div className="flex justify-between">
                           <span className="text-slate-400">Lat: 12.9716° N</span>
                           <span className="text-slate-400">Lng: 77.5946° E</span>
                        </div>
                        <div className="text-white font-medium mt-1">MG Road, Ward 4</div>
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Sidebar: Event Log */}
        <div className="border-l border-slate-800 flex-shrink-0 h-full">
           <EventLog 
             events={currentEvents} 
             onEventClick={handleEventClick}
             onStatusUpdate={handleStatusUpdate}
           />
        </div>
      </div>
    </div>
  );
};
