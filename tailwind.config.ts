import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0E2C50',
        action: '#2E7BD6',
        actionDeep: '#1F5FAE',
        tint: '#EAF4FF',
        chip: '#D6E9FF',
        successBg: '#D6F0E4',
        successInk: '#1F7A55',
        line: '#DCE9F8'
      },
      borderRadius: {
        xl2: '20px',
        xl3: '24px'
      },
      boxShadow: {
        soft: '0 14px 34px rgba(23,72,133,.10)',
        softer: '0 8px 20px rgba(23,72,133,.07)',
        pop: '0 20px 44px rgba(23,72,133,.18)'
      },
      fontFamily: {
        sans: ['var(--font-latin)', 'var(--font-arabic)', 'ui-sans-serif', 'system-ui', 'Segoe UI', 'Helvetica Neue', 'Arial', 'sans-serif']
      },
      keyframes: {
        floatTooth: {
          '0%': { transform: 'translate3d(0,0,0) rotate(0deg)' },
          '50%': { transform: 'translate3d(14px,-26px,0) rotate(8deg)' },
          '100%': { transform: 'translate3d(0,0,0) rotate(0deg)' }
        },
        pop: {
          '0%': { transform: 'scale(1)' },
          '35%': { transform: 'scale(.93)' },
          '70%': { transform: 'scale(1.05)' },
          '100%': { transform: 'scale(1)' }
        },
        burst: {
          '0%': { transform: 'translate(0,0) scale(.6) rotate(0deg)', opacity: '0' },
          '15%': { opacity: '.95' },
          '100%': { transform: 'translate(var(--dx), var(--dy)) scale(1.05) rotate(var(--rot))', opacity: '0' }
        },
        riseIn: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' }
        },
        shimmer: {
          '0%,100%': { opacity: '.55' },
          '50%': { opacity: '.9' }
        }
      },
      animation: {
        pop: 'pop .42s cubic-bezier(.34,1.56,.64,1)',
        burst: 'burst 1.1s ease-out forwards',
        riseIn: 'riseIn .45s ease-out both'
      }
    }
  },
  plugins: []
};

export default config;
