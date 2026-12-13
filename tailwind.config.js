/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0f7f2', 100: '#dcede1', 200: '#b9dbc4', 300: '#8cc2a0',
          400: '#5aa277', 500: '#3a8559', 600: '#2a6b46', 700: '#1f5638',
          800: '#1a452e', 900: '#143826',
        },
      },
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
    },
  },
  plugins: [],
}
