/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace']
      },
      colors: {
        brand: {
          50: '#F0F7FF',
          100: '#E0EFFE',
          200: '#BAE0FD',
          300: '#7CC7FB',
          400: '#38AAF5',
          500: '#227fc0',
          600: '#1b5ca2',
          700: '#154982',
          800: '#103864',
          900: '#0B2748'
        }
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(60deg, #1b5ca2, #227fc0, #227fc0)'
      },
      boxShadow: {
        soft: '0 10px 40px -10px rgba(17, 24, 39, 0.07)',
        brand: '0 10px 25px -5px rgba(27, 92, 162, 0.38)'
      }
    }
  },
  plugins: []
};
