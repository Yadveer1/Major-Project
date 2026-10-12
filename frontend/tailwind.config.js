/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50:  '#e8f8f0',
          100: '#cbf0dd',
          200: '#9be2bd',
          300: '#62ce98',
          400: '#2eb573',
          500: '#009B4D', // Primary Brand Green
          600: '#008742',
          700: '#006b35',
          800: '#04542c',
          900: '#054526',
          950: '#012714',
          DEFAULT: '#009B4D',
        },
        tangerine: {
          50:  '#fffde6',
          100: '#fff9b8',
          200: '#fff285',
          300: '#ffe952',
          400: '#ffdc1f',
          500: '#FFCC00', // Tangerine Yellow
          600: '#e6b300',
          700: '#b88600',
          800: '#8f6404',
          900: '#735008',
          950: '#422c01',
          DEFAULT: '#FFCC00',
        },
        ivory: {
          50:  '#fdfcf7',
          100: '#FAF5E9', // Warm Ivory Base
          200: '#f4ecda',
          300: '#ebdcc2',
          400: '#dfc7a1',
          500: '#cca978',
          600: '#b8905a',
          700: '#967143',
          800: '#7b5c39',
          900: '#664c31',
          950: '#392819',
          DEFAULT: '#FAF5E9',
        },
        surface: {
          DEFAULT: '#ffffff',
          secondary: '#FAF5E9',
          tertiary: '#f4ecda',
          ivory: '#FAF5E9',
          dark:    '#0e1812',
          'dark-secondary': '#16231d',
          'dark-tertiary': '#1e332a',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease-out',
        'slide-in': 'slideIn 0.2s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'pulse-soft': 'pulseSoft 2s infinite',
      },
      keyframes: {
        fadeIn:    { from: { opacity: 0 },               to: { opacity: 1 } },
        slideIn:   { from: { transform: 'translateX(-100%)' }, to: { transform: 'translateX(0)' } },
        slideUp:   { from: { transform: 'translateY(10px)', opacity: 0 }, to: { transform: 'translateY(0)', opacity: 1 } },
        pulseSoft: { '0%,100%': { opacity: 1 }, '50%': { opacity: .6 } },
      },
      boxShadow: {
        'card': '0 1px 3px 0 rgb(0 0 0 / 0.06), 0 1px 2px -1px rgb(0 0 0 / 0.06)',
        'card-md': '0 4px 6px -1px rgb(0 0 0 / 0.07), 0 2px 4px -2px rgb(0 0 0 / 0.07)',
        'card-lg': '0 10px 15px -3px rgb(0 0 0 / 0.08), 0 4px 6px -4px rgb(0 0 0 / 0.05)',
      },
    },
  },
  plugins: [],
}
