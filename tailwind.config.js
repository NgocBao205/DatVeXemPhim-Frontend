/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cinema: {
          950: '#0b0f19',
          900: '#111827',
          850: '#151d30',
          800: '#1f2937',
          700: '#374151',
          gold: '#f59e0b',
          goldHover: '#d97706',
          crimson: '#e11d48',
          crimsonHover: '#be123c',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
