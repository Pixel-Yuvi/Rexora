'use client';

export const LUXURY_MOTION = {
  entrance: {
    duration: 900,
    ease: 'cubic-bezier(0.16, 1, 0.3, 1)',
  },
  stagger: {
    delay: 140,
    maxItems: 5,
  },
  micro: {
    duration: 150,
    ease: 'cubic-bezier(0.23, 1, 0.32, 1)',
  },
  drawer: {
    duration: 260,
    ease: 'cubic-bezier(0.32, 0.72, 0, 1)',
  },
  modal: {
    duration: 220,
    ease: 'cubic-bezier(0.23, 1, 0.32, 1)',
  },
  focus: {
    duration: 120,
    ease: 'cubic-bezier(0.16, 1, 0.3, 1)',
  },
  scrollReveal: {
    duration: 700,
    ease: 'cubic-bezier(0.16, 1, 0.3, 1)',
    rootMargin: '0px 0px -10% 0px',
    threshold: 0.1,
  },
  buttonHover: {
    scale: 1.02,
    duration: 120,
    ease: 'cubic-bezier(0.16, 1, 0.3, 1)',
  },
  buttonActive: {
    scale: 0.98,
    duration: 80,
    ease: 'cubic-bezier(0.16, 1, 0.3, 1)',
  },
  pageTransition: {
    duration: 210,
    ease: 'cubic-bezier(0.16, 1, 0.3, 1)',
  },
  counter: {
    duration: 280,
    ease: 'outCubic',
  },
  sparkline: {
    duration: 280,
    ease: 'outCubic',
  },
  radialProgress: {
    duration: 290,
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
    scale: 1.03,
    duration: 130,
    ease: 'outCubic',
  },
  formTransition: {
    duration: 180,
    ease: 'outCubic',
  },
  toastEntrance: {
    duration: 170,
    ease: 'outCubic',
  },
  capabilitySelector: {
    scale: [1, 1.1, 1],
    duration: 180,
    ease: 'outCubic',
  },
  submitButton: {
    loadingScale: 0.96,
    duration: 140,
    ease: 'outCubic',
  },
} as const;

export type LuxuryMotionKey = keyof typeof LUXURY_MOTION;
