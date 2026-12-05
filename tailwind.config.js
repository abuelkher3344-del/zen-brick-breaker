/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        arabic: ['Cairo', 'Segoe UI', 'sans-serif'],
        latin: ['Plus Jakarta Sans', 'Segoe UI', 'sans-serif'],
      },
      colors: {
        cozy: {
          bg: '#161B26',
          surface: '#1E2536',
          card: '#252E42',
          lightBg: '#F5F1E8',
          lightCard: '#FFFFFF',
        },
      },
    },
  },
  plugins: [],
};
