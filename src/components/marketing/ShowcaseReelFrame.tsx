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
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  const [mounted, setMounted] = useState(false);
  const prefersReduced = useReducedMotion();
  const reduceMotion = mounted && Boolean(prefersReduced);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    // Guarantee the DOM muted property is set before playback (React omits SSR muted attr)
    vid.defaultMuted = true;
    vid.muted = muted;
    if (!prefersReduced) {
      vid
        .play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false));
    }
    return () => {
      vid.pause();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefersReduced]);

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
      style={reduceMotion ? undefined : { y, scale }}
      className={`group relative overflow-hidden rounded-2xl border border-border bg-sidebar ${className}`}
    >
      {/* Header Bar */}
      <div className="flex items-center justify-between border-b border-border bg-surface px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span className="h-2 w-2 rounded-full bg-primary" />
          <span className="text-xs font-medium text-foreground">
            {label}
          </span>
        </div>
        <span className="rounded-md bg-accent-warm/15 px-2.5 py-0.5 text-[11px] font-medium text-accent-warm">
          {badge}
        </span>
      </div>

      {/* Video Surface */}
      <div className="relative aspect-video bg-black">
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          muted={muted}
          loop
          playsInline
          preload="metadata"
          className="h-full w-full object-cover"
        />

        {/* Subtle editorial bottom vignette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/75 via-black/20 to-transparent"
        />

        {/* Playback Controls */}
        <div className="absolute bottom-3.5 right-3.5 z-20 flex items-center gap-2">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={playing ? 'Pause reel' : 'Play reel'}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background/85 text-foreground backdrop-blur-sm transition-colors hover:border-primary/60 hover:text-primary"
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? 'Unmute reel' : 'Mute reel'}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background/85 text-foreground backdrop-blur-sm transition-colors hover:border-primary/60 hover:text-primary"
          >
            {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>
    </motion.div>
  );
};
