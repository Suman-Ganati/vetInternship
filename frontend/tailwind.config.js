// frontend/tailwind.config.js

/** @type {import('tailwindcss').Config} */
export default {
  // 💡 CRITICAL: This line must be correct for Vite/React
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}", // Targets all your component and page files
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0fdf4',
          100: '#dcfce7',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
        }
      }
    },
  },
  plugins: [],
}