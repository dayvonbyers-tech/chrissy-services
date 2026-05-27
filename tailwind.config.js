/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          teal: '#0ABFBC',
          teal2: '#14B8A6',
          dark: '#1a1a2e',
          light: '#F0FFFE',
          accent: '#F59E0B',
          pink: '#EC4899',
        },
      },
    },
  },
  plugins: [],
}

