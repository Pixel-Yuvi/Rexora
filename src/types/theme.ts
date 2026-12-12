export type Theme = 'dark' | 'luxury' | 'amoled' | 'light' | 'system';
export type ResolvedTheme = 'dark' | 'luxury' | 'amoled' | 'light';
export type GradientTheme = 'sage' | 'champagne' | 'emerald-crimson' | 'emerald' | 'crimson' | 'none';
export type GradientIntensity = 'subtle' | 'vivid';

export interface ThemeContextType {
  theme: Theme;
  resolvedTheme: ResolvedTheme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  gradientTheme: GradientTheme;
  setGradientTheme: (preset: GradientTheme) => void;
  gradientIntensity: GradientIntensity;
  setGradientIntensity: (intensity: GradientIntensity) => void;
  gradientAnimated: boolean;
  setGradientAnimated: (animated: boolean) => void;
}
