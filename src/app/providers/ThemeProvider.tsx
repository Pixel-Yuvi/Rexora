'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import type {
  GradientIntensity,
  GradientTheme,
  ResolvedTheme,
  Theme,
  ThemeContextType,
} from '@/types/theme';

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const THEME_STORAGE_KEY = 'rexora-theme-preference';
const GRADIENT_STORAGE_KEY = 'rexora-gradient-preset';
const INTENSITY_STORAGE_KEY = 'rexora-gradient-intensity';
const ANIMATED_STORAGE_KEY = 'rexora-gradient-animated';

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<Theme>('luxury');
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>('luxury');
  const [gradientTheme, setGradientThemeState] = useState<GradientTheme>('champagne');
  const [gradientIntensity, setGradientIntensityState] = useState<GradientIntensity>('subtle');
  const [gradientAnimated, setGradientAnimatedState] = useState<boolean>(true);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY) as Theme | null;
      if (saved === 'light' || saved === 'dark' || saved === 'luxury' || saved === 'amoled' || saved === 'system') {
        setThemeState(saved);
      }
      const savedGrad = localStorage.getItem(GRADIENT_STORAGE_KEY) as GradientTheme | null;
      if (
        savedGrad === 'sage' ||
        savedGrad === 'champagne' ||
        savedGrad === 'emerald-crimson' ||
        savedGrad === 'emerald' ||
        savedGrad === 'crimson' ||
        savedGrad === 'none'
      ) {
        setGradientThemeState(savedGrad);
      }
      const savedIntensity = localStorage.getItem(
        INTENSITY_STORAGE_KEY,
      ) as GradientIntensity | null;
      if (savedIntensity === 'subtle' || savedIntensity === 'vivid') {
        setGradientIntensityState(savedIntensity);
      }
      const savedAnim = localStorage.getItem(ANIMATED_STORAGE_KEY);
      if (savedAnim === '0' || savedAnim === '1') {
        setGradientAnimatedState(savedAnim === '1');
      }
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;

    const updateResolvedTheme = () => {
      let target: ResolvedTheme = 'luxury';
      if (theme === 'system') {
        target = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      } else {
        target = theme;
      }

      setResolvedTheme(target);
      if (target === 'amoled') {
        root.classList.add('dark', 'amoled');
        root.classList.remove('luxury');
      } else if (target === 'luxury') {
        root.classList.add('luxury');
        root.classList.remove('dark', 'amoled');
      } else if (target === 'dark') {
        root.classList.add('dark');
        root.classList.remove('amoled', 'luxury');
      } else {
        root.classList.remove('dark', 'amoled', 'luxury');
      }
    };

    updateResolvedTheme();

    if (theme === 'system') {
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      const handler = () => updateResolvedTheme();
      mediaQuery.addEventListener('change', handler);
      return () => mediaQuery.removeEventListener('change', handler);
    }
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-gradient', gradientTheme);
    root.setAttribute('data-gradient-intensity', gradientIntensity);
    root.setAttribute('data-gradient-animated', gradientAnimated ? '1' : '0');
  }, [gradientTheme, gradientIntensity, gradientAnimated]);

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, newTheme);
    } catch {
      // ignore
    }
  };

  const toggleTheme = () => {
    const next: Theme =
      resolvedTheme === 'dark' ? 'luxury' : resolvedTheme === 'luxury' ? 'amoled' : resolvedTheme === 'amoled' ? 'light' : 'dark';
    setTheme(next);
  };

  const setGradientTheme = (preset: GradientTheme) => {
    setGradientThemeState(preset);
    try {
      localStorage.setItem(GRADIENT_STORAGE_KEY, preset);
    } catch {
      // ignore
    }
  };

  const setGradientIntensity = (intensity: GradientIntensity) => {
    setGradientIntensityState(intensity);
    try {
      localStorage.setItem(INTENSITY_STORAGE_KEY, intensity);
    } catch {
      // ignore
    }
  };

  const setGradientAnimated = (animated: boolean) => {
    setGradientAnimatedState(animated);
    try {
      localStorage.setItem(ANIMATED_STORAGE_KEY, animated ? '1' : '0');
    } catch {
      // ignore
    }
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        resolvedTheme,
        setTheme,
        toggleTheme,
        gradientTheme,
        setGradientTheme,
        gradientIntensity,
        setGradientIntensity,
        gradientAnimated,
        setGradientAnimated,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export function useTheme(): ThemeContextType {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
