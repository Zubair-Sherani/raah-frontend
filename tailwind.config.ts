import type { Config } from 'tailwindcss';
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        background: '#0a0a14',
        foreground: '#f5f5f7',
        primary: { DEFAULT: '#14b8a6', foreground: '#021310' },
        accent: { DEFAULT: '#facc15', foreground: '#1a1300' },
        muted: '#1a1a26',
        border: '#26263a',
      },
      fontFamily: { display: ['Syne', 'sans-serif'], sans: ['DM Sans', 'sans-serif'] },
    },
  },
  plugins: [],
};
export default config;
