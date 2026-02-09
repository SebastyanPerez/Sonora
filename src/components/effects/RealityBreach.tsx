import { useRef, useEffect } from 'react';

interface RealityBreachProps {
    onComplete: () => void;
}

export function RealityBreach({ onComplete }: RealityBreachProps) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        if (!video || !canvas) return;

        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) return;

        let animationFrameId: number;
        let isVideoReady = false;

        const renderFrame = () => {
            // Debug logging (throttled)
            if (Math.random() < 0.01) console.log("Rendering frame...", video.readyState, video.paused);

            if (video.ended) {
                console.log("Video ended");
                return;
            }

            // Ensure video has data
            if (video.readyState >= 2) {
                isVideoReady = true;

                // Set canvas size to match video 
                if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
                    canvas.width = video.videoWidth;
                    canvas.height = video.videoHeight;
                    console.log(`Canvas resized to ${canvas.width}x${canvas.height}`);
                }

                // Draw video frame
                ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

                // Get image data
                const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
                const data = frame.data;
                const length = data.length;

                // Luma Key: Loop through pixels and make black transparent
                for (let i = 0; i < length; i += 4) {
                    const r = data[i];
                    const g = data[i + 1];
                    const b = data[i + 2];

                    // Aggressive Luma Key for deep blacks
                    if (r < 40 && g < 40 && b < 40) {
                        data[i + 3] = 0; // Transparent
                    }
                }

                // Put processed data back
                ctx.putImageData(frame, 0, 0);
            }

            animationFrameId = requestAnimationFrame(renderFrame);
        };

        // Start render loop immediately
        renderFrame();

        // Force play
        const startVideo = async () => {
            try {
                await video.play();
                console.log("Video playing successfully");
                // Trigger global reality glitch
                document.body.classList.add('glitch-mode');
            } catch (err) {
                console.error("Video play failed:", err);
                // Fallback: If autoplay is blocked, we must show something or close
                // For now, try to mute and play again or just fail gracefully
                onComplete();
            }
        };

        startVideo();

        return () => {
            document.body.classList.remove('glitch-mode');
            cancelAnimationFrame(animationFrameId);
        };
    }, []);

    // Also ensure we clean up if onComplete is called
    const handleComplete = () => {
        document.body.classList.remove('glitch-mode');
        onComplete();
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden pointer-events-none">
            {/* Darken backdrop - slightly less opaque to show app better */}
            <div className="absolute inset-0 bg-black/60" />

            {/* Hidden Video Source - Must NOT be display:none for canvas to read it in some browsers */}
            <video
                ref={videoRef}
                src="/miguel.mp4"
                className="absolute opacity-0 pointer-events-none"
                muted
                playsInline
                onEnded={handleComplete}
                onError={(e) => {
                    console.error("Video error:", e);
                    // attempt to close if video fails
                    handleComplete();
                }}
            />

            {/* Canvas Output for Transparecy Effect */}
            <canvas
                ref={canvasRef}
                className="w-full h-full object-cover animate-in fade-in duration-300 scale-110 relative z-20 drop-shadow-[0_0_30px_rgba(217,70,239,0.5)]"
            />

            {/* Overlay Effects */}
            <div className="absolute inset-0 z-30 scanline opacity-20 pointer-events-none" />
        </div>
    );
}

