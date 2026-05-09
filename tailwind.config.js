/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#e8f7ef',
          100: '#c6ecd6',
          200: '#94dab5',
          300: '#5fc591',
          400: '#37b074',
          500: '#1f9b5d',
          600: '#157d4a',
          700: '#10643c',
          800: '#0c4d2f',
          900: '#073922'
        },
        danger: '#ef4444',
        warning: '#f59e0b'
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'Avenir', 'Helvetica', 'Arial', 'sans-serif']
      }
    }
  },
  plugins: []
}
