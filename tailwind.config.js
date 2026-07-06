/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  // Record-type colors are applied dynamically (bg-${color}-50), so keep them.
  safelist: [
    ...['violet', 'sky', 'amber', 'emerald', 'rose', 'slate', 'brand'].flatMap((c) => [
      `bg-${c}-50`,
      `text-${c}-600`,
      `text-${c}-700`,
      `ring-${c}-200`,
    ]),
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eefdf6',
          100: '#d6f9e8',
          200: '#aff1d3',
          300: '#79e4b8',
          400: '#3fce97',
          500: '#19b37c',
          600: '#0d9165',
          700: '#0c7453',
          800: '#0d5c44',
          900: '#0c4c3a',
        },
        ink: {
          50: '#f6f8fb',
          100: '#eaeef4',
          200: '#d3dbe7',
          300: '#aebccf',
          400: '#8295b2',
          500: '#617599',
          600: '#4c5d7f',
          700: '#3f4c67',
          800: '#374257',
          900: '#0f1729',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'Segoe UI', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 10px 40px -12px rgba(15, 23, 41, 0.18)',
        glow: '0 0 0 1px rgba(25,179,124,0.25), 0 12px 36px -10px rgba(25,179,124,0.45)',
      },
      backgroundImage: {
        'grid-fade':
          'radial-gradient(circle at 1px 1px, rgba(15,23,41,0.06) 1px, transparent 0)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.6s ease-out both',
        float: 'float 6s ease-in-out infinite',
        shimmer: 'shimmer 2.5s linear infinite',
      },
    },
  },
  plugins: [],
}
