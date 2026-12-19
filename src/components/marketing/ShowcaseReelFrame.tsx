'use client';

import React, { useRef, useState } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';

interface ShowcaseReelFrameProps {
  src: string;
  poster: string;
  label: string;
  badge: string;
  className?: string;
}

export const ShowcaseReelFrame: React.FC<ShowcaseReelFrameProps> = ({
  src,
  poster,
  label,
  badge,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(true);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [18, -18]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [0.985, 1, 0.99]);

  const togglePlay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      void vid.play().catch(() => undefined);
      setPlaying(true);
    } else {
      vid.pause();
      setPlaying(false);
    }
  };

  const toggleMute = () => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.muted = !vid.muted;
    setMuted(vid.muted);
  };

  return (
    <motion.div
      ref={containerRef}
      style={prefersReduced ? undefined : { y, scale }}
      className={`group relative overflow-hidden rounded-[28px] border border-[#d4af6e]/25 bg-[#090a0d] shadow-[0_32px_90px_-24px_rgba(0,0,0,0.85)] ${className}`}
    >
      {/* Top champagne specular rim */}
      <div
        aria-hidden="true"
        className="luxury-hairline pointer-events-none absolute inset-x-12 top-0 z-20 h-px"
      />

      {/* Cinema Header Bar */}
      <div className="flex items-center justify-between border-b border-white/[0.07] bg-[#0b0c10]/90 px-4 py-3 backdrop-blur-md">
        <div className="flex items-center gap-2.5">
          <span className="h-2 w-2 rounded-full bg-[#34d399] shadow-[0_0_8px_#34d399]" />
          <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#cfc8b8]">
            {label}
          </span>
        </div>
        <span className="rounded-full border border-[#d4af6e]/30 bg-[#d4af6e]/10 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-[#e7cfa0]">
          {badge}
        </span>
      </div>

      {/* Video Surface */}
      <div className="relative aspect-video bg-black">
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          autoPlay={!prefersReduced}
          muted={muted}
          loop
          playsInline
          className="h-full w-full object-cover"
        />

        {/* Subtle editorial bottom vignette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/75 via-black/20 to-transparent"
        />

        {/* Custom Luxury Playback Controls */}
        <div className="absolute bottom-3.5 right-3.5 z-20 flex items-center gap-2">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={playing ? 'Pause reel' : 'Play reel'}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#d4af6e]/35 bg-[#090a0d]/80 text-[#f5f2ea] backdrop-blur-md transition-all hover:border-[#e7cfa0] hover:bg-[#d4af6e]/20"
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? 'Unmute reel' : 'Mute reel'}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[#d4af6e]/35 bg-[#090a0d]/80 text-[#f5f2ea] backdrop-blur-md transition-all hover:border-[#e7cfa0] hover:bg-[#d4af6e]/20"
          >
            {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>
    </motion.div>
  );
};
