import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        apex: {
          navy: '#06142E',
          slate: '#0B1D3A',
          blue: '#00AEEF',
          cobalt: '#0052CC',
          gold: '#D4AF37',
          emerald: '#10B981',
          surface: '#F8FAFC',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['Georgia', 'Cambria', '"Times New Roman"', 'Times', 'serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
      boxShadow: {
        luxury: '0 20px 50px -12px rgba(6, 20, 46, 0.12)',
        glow: '0 0 30px rgba(0, 174, 239, 0.35)',
      },
    },
  },
  plugins: [],
};

export default config;
