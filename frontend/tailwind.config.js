/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ['class'],
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      // ─── Luxury Color Palette ──────────────────────────────
      colors: {
        cream: {
          50: '#FEFCF8',
          100: '#FDF8F0',
          200: '#FAF0E0',
          300: '#F5E6CC',
          400: '#EDD8B4',
          500: '#E0C59A',
          600: '#C8A870',
          700: '#A8894E',
          800: '#7A6235',
          900: '#4D3D1F',
        },
        stone: {
          50: '#FAFAF9',
          100: '#F5F5F0',
          200: '#E8E8E0',
          300: '#D4D4C8',
          400: '#B8B8A8',
          500: '#9A9A88',
          600: '#7A7A68',
          700: '#5E5E50',
          800: '#3E3E34',
          900: '#1E1E18',
        },
        gold: {
          50: '#FFFBF0',
          100: '#FFF4D0',
          200: '#FFE89A',
          300: '#FFD85A',
          400: '#FFC820',
          500: '#E6AC00',
          600: '#C08900',
          700: '#946700',
          800: '#6B4A00',
          900: '#3D2900',
        },
        charcoal: '#1A1A1A',
        ivory: '#FAFAF7',
        parchment: '#F5F0E8',
        mink: '#B8A898',
        obsidian: '#0D0D0D',
      },

      // ─── Typography ───────────────────────────────────────
      fontFamily: {
        serif: ['Georgia', 'serif'],
        sans: ['system-ui', 'sans-serif'],
        display: ['Georgia', 'serif'],
        mono: ['monospace'],
      },

      // ─── Spacing & Sizing ─────────────────────────────────
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '100': '25rem',
        '112': '28rem',
        '128': '32rem',
      },

      // ─── Animations ───────────────────────────────────────
      animation: {
        'fade-in': 'fadeIn 0.6s ease-out',
        'fade-up': 'fadeUp 0.7s ease-out',
        'fade-down': 'fadeDown 0.7s ease-out',
        'slide-in-left': 'slideInLeft 0.6s ease-out',
        'slide-in-right': 'slideInRight 0.6s ease-out',
        'scale-in': 'scaleIn 0.5s ease-out',
        'float': 'float 6s ease-in-out infinite',
        'shimmer': 'shimmer 2s linear infinite',
        'spin-slow': 'spin 8s linear infinite',
        'marquee': 'marquee 30s linear infinite',
        'marquee-reverse': 'marquee 30s linear infinite reverse',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(30px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeDown: {
          '0%': { opacity: '0', transform: 'translateY(-30px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideInLeft: {
          '0%': { opacity: '0', transform: 'translateX(-40px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        slideInRight: {
          '0%': { opacity: '0', transform: 'translateX(40px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.9)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-15px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },

      // ─── Backgrounds ──────────────────────────────────────
      backgroundImage: {
        'grain': "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.4'/%3E%3C/svg%3E\")",
        'gold-gradient': 'linear-gradient(135deg, #E6AC00 0%, #FFD85A 50%, #C08900 100%)',
        'cream-gradient': 'linear-gradient(180deg, #FEFCF8 0%, #F5F0E8 100%)',
        'luxury-gradient': 'linear-gradient(135deg, #FEFCF8 0%, #FDF8F0 40%, #F5E6CC 100%)',
      },

      // ─── Box Shadows ──────────────────────────────────────
      boxShadow: {
        'luxury': '0 4px 30px rgba(0, 0, 0, 0.05), 0 1px 4px rgba(0, 0, 0, 0.04)',
        'luxury-md': '0 8px 40px rgba(0, 0, 0, 0.08), 0 2px 8px rgba(0, 0, 0, 0.05)',
        'luxury-lg': '0 20px 60px rgba(0, 0, 0, 0.1), 0 4px 16px rgba(0, 0, 0, 0.06)',
        'gold': '0 4px 20px rgba(230, 172, 0, 0.3)',
        'inset-luxury': 'inset 0 1px 0 rgba(255, 255, 255, 0.6)',
      },

      // ─── Border Radius ────────────────────────────────────
      borderRadius: {
        'luxury': '2px',
        'soft': '8px',
      },

      // ─── Blur ─────────────────────────────────────────────
      backdropBlur: {
        'luxury': '20px',
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/typography'),
    require('@tailwindcss/aspect-ratio'),
  ],
};
