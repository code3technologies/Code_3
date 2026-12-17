import tailwindcssAnimate from 'tailwindcss-animate'
import typography from '@tailwindcss/typography'

/** @type {import('tailwindcss').Config} */
const config = {
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
  ],
  plugins: [
    tailwindcssAnimate, 
    typography, 
    function({ addUtilities }) {
      addUtilities({
        '.animation-paused': {
          'animation-play-state': 'paused',
        },
      })
    }
  ],
  prefix: '',
  safelist: [
    'lg:col-span-4',
    'lg:col-span-6',
    'lg:col-span-8',
    'lg:col-span-12',
    'border-border',
    'bg-card',
    'border-error',
    'bg-error/30',
    'border-success',
    'bg-success/30',
    'border-warning',
    'bg-warning/30',
  ],
  theme: {
    container: {
      center: true,
      padding: {
        DEFAULT: '1rem',
        sm: '1rem',
        md: '2rem',
        lg: '2rem',
        xl: '2rem',
        '2xl': '2rem',
      },
      screens: {
        sm: '40rem',
        md: '48rem',
        lg: '64rem',
        xl: '80rem',
        '2xl': '86rem',
      },
    },
    extend: {
      gridTemplateRows: {
        '6': 'repeat(6, minmax(0, 1fr))',
        '7': 'repeat(7, minmax(0, 1fr))',
        '8': 'repeat(8, minmax(0, 1fr))',
      },
      minHeight: {
        '180': '180px',
        '200': '200px',
        '300': '300px',
        '400': '400px',
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
        'gentle-pulse': 'gentle-pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'scroll': 'scroll 30s linear infinite',
        'scroll-slow': 'scroll 50s linear infinite',
        'scroll-veryslow': 'scroll 90s linear infinite',
        'scroll-fast': 'scroll 20s linear infinite',
        'slide-in-from-bottom': 'slide-in-from-bottom 6s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards',
        'slide-in-from-top': 'slide-in-from-top 6s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards',
        'drift': 'drift 14s ease-in-out infinite',
        'streak-sway': 'streak-sway 12s ease-in-out infinite',
        'step-in': 'step-in 0.4s ease-out',
        'result-pop': 'result-pop 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)',
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      colors: {
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        background: 'hsl(var(--background))',
        border: 'hsla(var(--border))',
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        foreground: 'hsl(var(--foreground))',
        input: 'hsl(var(--input))',
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        ring: 'hsl(var(--ring))',
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        success: 'hsl(var(--success))',
        error: 'hsl(var(--error))',
        warning: 'hsl(var(--warning))',
        primary_red: '#C90E1D',
        secondary_red: '#FF3B4B',
      },
      fontFamily: {
        sans: ['var(--font-open-sauce)', 'sans-serif'],
        // System monospace: Geist Mono was preloaded on every page (57KB) for
        // a handful of spec/blueprint blocks.
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace'],
        mechano: ['var(--font-ca-mechano)', 'sans-serif'],
      },
      fontSize: {
        h1: ['56px', { lineHeight: '130%', fontWeight: '500' }],
        h2: ['48px', { lineHeight: '130%', fontWeight: '600' }],
        h3: ['32px', { lineHeight: '130%', fontWeight: '600' }],
        b1: ['28px', { lineHeight: '130%', fontWeight: '400' }],
        b2: ['24px', { lineHeight: '130%', fontWeight: '400' }],
        b3: ['20px', { lineHeight: '130%', fontWeight: '400' }],
        b4: ['18px', { lineHeight: '130%', fontWeight: '400' }],
        b5: ['16px', { lineHeight: '130%', fontWeight: '400' }],
        'btn-lg': ['20px', { lineHeight: '1.9rem', fontWeight: '500' }],
        'btn-sm': ['14px', { lineHeight: '1.7rem', fontWeight: '500' }],
        'btn-link': ['14px', { lineHeight: '20px', fontWeight: '600' }],
      },
      spacing: {
        space40: '2.5rem', // 40px
        space32: '2rem',   // 32px
        space16: '1rem',   // 16px
      },
      keyframes: {
        'accordion-down': {
          from: { height: '0' },
          to: { height: 'var(--radix-accordion-content-height)' },
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: '0' },
        },
        'gentle-pulse': {
          '50%': { 
            opacity: '0.8',
            scale: '0.97'
          },
        },
        'slide-in-from-bottom': {
          '0%': { transform: 'translateY(0%)', opacity: '1' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        'slide-in-from-top': {
          '0%': { transform: 'translateY(-0%)', opacity: '1' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        scroll: {
          '0%': {
            transform: 'translateX(0)'
          },
          '100%': {
            transform: 'translateX(-100%)'
          },
        },
        drift: {
          '0%, 100%': { transform: 'translate(0px, 0px) scale(1)' },
          '50%': { transform: 'translate(30px, -30px) scale(1.12)' },
        },
        'streak-sway': {
          '0%, 100%': { transform: 'translateX(0px) rotate(-20deg)' },
          '50%': { transform: 'translateX(70px) rotate(-20deg)' },
        },
        'step-in': {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'result-pop': {
          '0%': { opacity: '0', transform: 'scale(0.94)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },
    },
  },
}

export default config
