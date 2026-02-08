import { useEffect, useState } from 'react';

interface RealityBreachProps {
    onComplete: () => void;
}

export function RealityBreach({ onComplete }: RealityBreachProps) {
    // Add timestamp to force GIF reload on mount
    const [gifSrc] = useState(`/breach.gif?t=${Date.now()}`);

    useEffect(() => {
        // The GIF loops, so we manually time the "breach" duration.
        // Assuming the main action happens within ~3.5 seconds.
        const timer = setTimeout(() => {
            onComplete();
        }, 3500);

        return () => clearTimeout(timer);
    }, [onComplete]);

    return (
        <div className="fixed inset-0 z-[100] bg-black flex items-center justify-center overflow-hidden">
            {/* Scanline Overlay to hide low res imperfections */}
            <div className="absolute inset-0 z-10 scanline opacity-30 pointer-events-none" />
            <div className="absolute inset-0 z-10 bg-purple-900/10 mix-blend-overlay pointer-events-none" />

            <img
                src={gifSrc}
                alt="Reality Breach"
                className="w-full h-full object-cover animate-in fade-in duration-300 mix-blend-screen scale-110"
            />
        </div>
    );
}
