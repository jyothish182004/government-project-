/**
 * Extracts frames from a video file at a specified interval.
 * Returns an array of base64 strings representing the frames.
 */
export const extractFramesFromVideo = async (
  videoFile: File, 
  intervalSeconds: number = 2, 
  maxFrames: number = 30
): Promise<{ base64Images: string[]; timestamps: number[] }> => {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    if (!ctx) {
      reject(new Error("Could not get canvas context"));
      return;
    }

    const url = URL.createObjectURL(videoFile);
    video.src = url;
    video.muted = true;
    video.playsInline = true;
    video.crossOrigin = "anonymous";

    const frames: string[] = [];
    const timestamps: number[] = [];
    let currentTime = 0;
    let framesCaptured = 0;

    video.onloadedmetadata = async () => {
      canvas.width = 480; // Resize for API efficiency
      canvas.height = Math.floor(video.videoHeight * (480 / video.videoWidth));
      
      const duration = video.duration;
      // Adjust interval if video is too long to fit in maxFrames
      const calculatedInterval = duration / maxFrames > intervalSeconds 
        ? duration / maxFrames 
        : intervalSeconds;

      const seekResolve = (time: number) => {
        return new Promise<void>((res) => {
          const onSeek = () => {
            video.removeEventListener('seeked', onSeek);
            res();
          };
          video.addEventListener('seeked', onSeek);
          video.currentTime = time;
        });
      };

      while (currentTime < duration && framesCaptured < maxFrames) {
        await seekResolve(currentTime);
        
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        // Get JPEG base64 (remove data:image/jpeg;base64, prefix later if needed, but Gemini usually takes raw base64)
        const dataUrl = canvas.toDataURL('image/jpeg', 0.6); 
        // Remove prefix for the API
        const base64 = dataUrl.split(',')[1];
        
        frames.push(base64);
        timestamps.push(currentTime);
        
        currentTime += calculatedInterval;
        framesCaptured++;
      }

      URL.revokeObjectURL(url);
      resolve({ base64Images: frames, timestamps });
    };

    video.onerror = (e) => {
      URL.revokeObjectURL(url);
      reject(e);
    };
  });
};