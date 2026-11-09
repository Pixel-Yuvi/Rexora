import type { Config } from 'tailwindcss';

export default {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        background: 'var(--color-background)',
        sidebar: 'var(--color-sidebar)',
        surface: {
          DEFAULT: 'var(--color-surface)',
          elevated: 'var(--color-surface-elevated)',
          active: 'var(--color-surface-active)',
          drawer: 'var(--color-surface-drawer)',
        },
        border: {
          DEFAULT: 'var(--color-border)',
          specular: 'var(--color-border-specular)',
          focus: 'var(--color-border-focus)',
          danger: 'var(--color-border-danger)',
        },
        foreground: 'var(--color-foreground)',
        muted: 'var(--color-muted)',
        disabled: 'var(--color-disabled)',
        primary: {
          DEFAULT: 'var(--color-primary)',
          strong: 'var(--color-primary-strong)',
        },
        secondary: 'var(--color-secondary)',
        success: 'var(--color-success)',
        warning: 'var(--color-warning)',
        danger: 'var(--color-danger)',
        brand: {
          crimson: 'var(--color-brand-crimson)',
        },
        channel: {
          youtube: '#FF0000',
          instagram: '#E1306C',
          facebook: '#1877F2',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Plus Jakarta Sans', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'ui-monospace', 'SFMono-Regular', 'monospace'],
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
        'specular-teal': '0 0 20px -2px rgba(35, 199, 173, 0.25)',
        'specular-glow': '0 0 35px -5px rgba(20, 184, 166, 0.20)',
        'elevated-card': '0 8px 30px rgba(0, 0, 0, 0.35)',
        'drawer-dark': '-10px 0 30px rgba(0, 0, 0, 0.50)',
      },
      keyframes: {
        'shimmer': {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
        'pulse-subtle': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.6' },
        },
      },
      animation: {
        'shimmer': 'shimmer 2s infinite linear',
        'pulse-subtle': 'pulse-subtle 2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
} satisfies Config;
