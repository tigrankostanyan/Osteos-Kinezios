/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
    '!./src/features/admin/**/*.{js,ts,jsx,tsx}',
    '!./src/app/ProtectedAdminView.tsx',
  ],
  corePlugins: {
    container: false,
  },
  theme: {
    screens: {
      xxs: '280px',
      xs: '360px',
      sm: '640px',
      md: '768px',
      lg: '1024px',
      xl: '1280px',
      '2xl': '1440px',
      '3xl': '1600px',
    },
    container: {
      center: true,
      padding: {
        DEFAULT: '1rem',
        sm: '1.5rem',
        md: '2rem',
        lg: '2.5rem',
        xl: '3rem',
      },
      screens: {
        '3xl': '1600px',
      },
    },
    extend: {
      maxWidth: {
        container: '1600px',
      },
      spacing: {
        4.5: '1.125rem',
        5.5: '1.375rem',
        13: '3.25rem',
        18: '4.5rem',
        22: '5.5rem',
        header: 'var(--header-height)',
        'header-compact': 'var(--header-height-compact)',
      },
      zIndex: {
        1: '1',
      },
      backdropBlur: {
        xs: '2px',
      },
      dropShadow: {
        xs: '0 1px 1px rgba(0, 0, 0, 0.05)',
      },
      colors: {
        gray: {
          150: '#ebedf0',
        },
        brand: {
          50: 'var(--color-brand-50)',
          100: 'var(--color-brand-100)',
          200: 'var(--color-brand-200)',
          300: 'var(--color-brand-300)',
          400: 'var(--color-brand-400)',
          500: 'var(--color-brand-500)',
          600: 'var(--color-brand-600)',
          700: 'var(--color-brand-700)',
          800: 'var(--color-brand-800)',
          900: 'var(--color-brand-900)',
          950: 'var(--color-brand-950)',
        },
        surface: {
          white: 'var(--color-surface-white)',
          mint: 'var(--color-surface-mint)',
          soft: 'var(--color-surface-soft)',
          dark: 'var(--color-surface-dark)',
        },
        ink: {
          primary: 'var(--color-ink-primary)',
          secondary: 'var(--color-ink-secondary)',
          muted: 'var(--color-ink-muted)',
          inverse: 'var(--color-ink-inverse)',
        },
      },
      fontFamily: {
        sans: [
          '"Noto Sans Armenian"',
          'Montserrat',
          'Manrope',
          'system-ui',
          '-apple-system',
          'sans-serif',
        ],
      },
      borderRadius: {
        sm: 'var(--radius-sm)',
        md: 'var(--radius-md)',
        lg: 'var(--radius-lg)',
        xl: 'var(--radius-xl)',
        '2xl': 'var(--radius-2xl)',
      },
      boxShadow: {
        '2xs': '0 1px 2px 0 rgba(12, 35, 44, 0.03)',
        xs: '0 1px 3px 0 rgba(12, 35, 44, 0.05), 0 1px 2px -1px rgba(12, 35, 44, 0.04)',
        card: 'var(--shadow-card)',
        elevated: 'var(--shadow-elevated)',
        header: 'var(--shadow-header)',
        glow: 'var(--shadow-glow)',
      },
    },
  },
  plugins: [],
};
