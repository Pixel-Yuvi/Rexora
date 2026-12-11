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
          foreground: 'var(--color-primary-foreground)',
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
        heading: ['var(--font-display)', 'var(--font-sans)', 'sans-serif'],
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
