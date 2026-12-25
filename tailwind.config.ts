import type { Config } from 'tailwindcss';

export default {
  darkMode: 'class',
  content: [
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/features/**/*.{js,ts,jsx,tsx,mdx}',
    './src/lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        background: 'rgb(var(--rgb-background) / <alpha-value>)',
        sidebar: 'rgb(var(--rgb-sidebar) / <alpha-value>)',
        surface: {
          DEFAULT: 'rgb(var(--rgb-surface) / <alpha-value>)',
          elevated: 'rgb(var(--rgb-surface-elevated) / <alpha-value>)',
          active: 'rgb(var(--rgb-surface-active) / <alpha-value>)',
          drawer: 'rgb(var(--rgb-surface-drawer) / <alpha-value>)',
        },
        border: {
          DEFAULT: 'rgb(var(--rgb-border) / <alpha-value>)',
          specular: 'var(--color-border-specular)',
          focus: 'rgb(var(--rgb-border-focus) / <alpha-value>)',
          danger: 'rgb(var(--rgb-border-danger) / <alpha-value>)',
        },
        foreground: 'rgb(var(--rgb-foreground) / <alpha-value>)',
        muted: 'rgb(var(--rgb-muted) / <alpha-value>)',
        disabled: 'rgb(var(--rgb-disabled) / <alpha-value>)',
        primary: {
          DEFAULT: 'rgb(var(--rgb-primary) / <alpha-value>)',
          strong: 'rgb(var(--rgb-primary-strong) / <alpha-value>)',
          foreground: 'rgb(var(--rgb-primary-foreground) / <alpha-value>)',
        },
        secondary: 'rgb(var(--rgb-secondary) / <alpha-value>)',
        'accent-warm': 'rgb(var(--rgb-accent-warm) / <alpha-value>)',
        success: 'rgb(var(--rgb-success) / <alpha-value>)',
        warning: 'rgb(var(--rgb-warning) / <alpha-value>)',
        danger: 'rgb(var(--rgb-danger) / <alpha-value>)',
        brand: {
          crimson: 'rgb(var(--rgb-brand-crimson) / <alpha-value>)',
        },
        channel: {
          youtube: '#FF0000',
          instagram: '#E1306C',
          facebook: '#1877F2',
        },
      },
      fontFamily: {
        heading: ['var(--font-display)', 'Georgia', 'serif'],
        sans: ['var(--font-sans)', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      borderRadius: {
        sm: '4px',
        DEFAULT: '8px',
        md: '10px',
        lg: '12px',
        xl: '16px',
        '2xl': '20px',
        full: '9999px',
      },
      boxShadow: {
        'specular-teal':
          '0 0 0 1px rgba(94, 140, 130, 0.22), 0 10px 24px -10px rgba(0, 0, 0, 0.45)',
        'specular-glow': '0 14px 32px -12px rgba(0, 0, 0, 0.50)',
        'elevated-card': '0 8px 30px rgba(0, 0, 0, 0.35)',
        'drawer-dark': '-10px 0 30px rgba(0, 0, 0, 0.50)',
      },
      keyframes: {
        shimmer: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
        'pulse-subtle': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.65' },
        },
      },
      animation: {
        shimmer: 'shimmer 2s infinite linear',
        'pulse-subtle': 'pulse-subtle 2.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
} satisfies Config;
