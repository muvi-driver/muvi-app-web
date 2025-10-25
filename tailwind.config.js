/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        'brand-dark': '#0A0A0A',
        'brand-accent': '#10E8E0',
        'brand-light': '#FFFFFF',
        'brand-secondary': '#C7C9D1',
        'brand-surface': '#111111',
        'brand-surface-light': '#181818',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
};
