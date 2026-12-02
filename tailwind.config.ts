import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: 'var(--color-navy)',
        surface: 'var(--color-surface)',
        border: 'var(--color-border)',
        primary: 'var(--primary)',
        secondary: 'var(--secondary)',
        'text-main': 'var(--color-text)',
        muted: 'var(--color-muted)',
        'back-blue': 'var(--color-back)',
        'lay-pink': 'var(--color-lay)',
        sky1: '#A7D8FD',
        pink1: '#F9C9D4',
        blue3: '#0f2462',
        gray1: '#bbbbbb',
        gray2: '#dee2e6',
        gray3: '#8f8f8f',
        gray4: '#cccccc',
        gray5: '#f2f2f2',
        gray6: '#343a40',
        gray7: '#273a47',
        black1: '#212529',
        red1: '#8b0000',
        success: 'var(--color-success)',
        danger: 'var(--color-danger)',
      },
      fontFamily: {
        sans: ['var(--font-roboto-condensed)', 'Roboto', 'system-ui', 'sans-serif'],
        lato: ['var(--font-lato)', 'system-ui', 'sans-serif'],
      },
      animation: {
        'pulse-live': 'pulse-live 1.5s ease-in-out infinite',
        'slide-up': 'slide-up 0.3s ease-out',
        'fade-in': 'fade-in 0.3s ease-out',
        shimmer: 'shimmer 1.5s infinite',
        'provider-pulse': 'provider-pulse 2.2s ease-in-out infinite',
      },
      keyframes: {
        'pulse-live': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.4' },
        },
        'slide-up': {
          '0%': { transform: 'translateY(100%)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'provider-pulse': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.78' },
        },
      },
    },
  },
  plugins: [],
};

export default config;
