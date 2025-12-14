import React, { useCallback } from 'react';
import { Upload, FileVideo, Loader2 } from 'lucide-react';

interface VideoUploaderProps {
  onFileSelect: (file: File) => void;
  isProcessing: boolean;
  processingStage?: string;
}

export const VideoUploader: React.FC<VideoUploaderProps> = ({ onFileSelect, isProcessing, processingStage }) => {
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (isProcessing) return;
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith('video/')) {
        onFileSelect(file);
      } else {
        alert("Please upload a video file.");
      }
    }
  }, [onFileSelect, isProcessing]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFileSelect(e.target.files[0]);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[400px] w-full bg-slate-850 rounded-xl border-2 border-dashed border-slate-700 hover:border-primary-500 transition-colors duration-300">
      <div 
        className="w-full h-full flex flex-col items-center justify-center p-10 cursor-pointer"
        onDrop={handleDrop}
        onDragOver={handleDragOver}
      >
        {isProcessing ? (
          <div className="text-center animate-pulse">
            <Loader2 className="w-16 h-16 text-primary-500 animate-spin mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">Analyzing Footage</h3>
            <p className="text-slate-400">{processingStage || "Processing..."}</p>
          </div>
        ) : (
          <>
            <div className="bg-slate-800 p-6 rounded-full mb-6">
              <Upload className="w-12 h-12 text-primary-500" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">Upload CCTV Footage</h3>
            <p className="text-slate-400 mb-8 text-center max-w-md">
              Drag and drop your video file here, or click to browse. 
              Supports MP4, WebM, MOV.
            </p>
            <label className="bg-primary-600 hover:bg-primary-500 text-white font-semibold py-3 px-8 rounded-lg cursor-pointer transition-colors shadow-lg shadow-blue-900/20 flex items-center gap-2">
              <FileVideo className="w-5 h-5" />
              <span>Select Video File</span>
              <input 
                type="file" 
                accept="video/*" 
                className="hidden" 
                onChange={handleFileChange}
              />
            </label>
          </>
        )}
      </div>
    </div>
  );
};
