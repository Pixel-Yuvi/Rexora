'use client';

export const LUXURY_MOTION = {
  entrance: {
    duration: 300,
    ease: 'outCubic',
  },
  stagger: {
    delay: 40,
    maxItems: 6,
  },
  micro: {
    duration: 150,
    ease: 'outCubic',
  },
  drawer: {
    duration: 240,
    ease: 'outCubic',
  },
  modal: {
    duration: 190,
    ease: 'outCubic',
  },
  focus: {
    duration: 120,
    ease: 'outCubic',
  },
  scrollReveal: {
    duration: 320,
    ease: 'outCubic',
    rootMargin: '0px 0px -10% 0px',
    threshold: 0.1,
  },
  buttonHover: {
    scale: 1.0,
    duration: 140,
    ease: 'outCubic',
  },
  buttonActive: {
    scale: 0.98,
    duration: 90,
    ease: 'outCubic',
  },
  pageTransition: {
    duration: 180,
    ease: 'outCubic',
  },
  counter: {
    duration: 280,
    ease: 'outCubic',
  },
  sparkline: {
    duration: 260,
    ease: 'outCubic',
  },
  radialProgress: {
    duration: 280,
    ease: 'outCubic',
  },
  orbitalPulse: {
    duration: 3600,
    ease: 'linear',
  },
  audioWave: {
    duration: 1280,
    ease: 'inOutSine',
  },
  signalGraphics: {
    duration: 1620,
    ease: 'inOutSine',
  },
  particleField: {
    duration: [5000, 9000],
    ease: 'inOutSine',
  },
  magneticHover: {
    scale: 1.01,
    duration: 130,
    ease: 'outCubic',
  },
  formTransition: {
    duration: 160,
    ease: 'outCubic',
  },
  toastEntrance: {
    duration: 170,
    ease: 'outCubic',
  },
  capabilitySelector: {
    scale: [1, 1.05, 1],
    duration: 160,
    ease: 'outCubic',
  },
  submitButton: {
    loadingScale: 0.98,
    duration: 120,
    ease: 'outCubic',
  },
} as const;

export type LuxuryMotionKey = keyof typeof LUXURY_MOTION;
