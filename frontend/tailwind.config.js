/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        olive: {
          50: '#f4f6f1',
          100: '#e4eadc',
          200: '#c9d5b8',
          300: '#a7b98d',
          400: '#869f68',
          500: '#68824c',
          600: '#51673b',
          700: '#405130',
          800: '#364229',
          900: '#2f3925',
          950: '#171e11',
        },
        steel: {
          50: '#f4f6f7',
          100: '#e3e8ea',
          200: '#cad2d7',
          300: '#a5b3bb',
          400: '#798d99',
          500: '#5e7280',
          600: '#515f6c',
          700: '#46505a',
          800: '#3e454e',
          900: '#373c43',
          950: '#22262b',
        },
      },
      fontFamily: {
        display: ['"Barlow Condensed"', 'sans-serif'],
        sans: ['"IBM Plex Sans"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      boxShadow: {
        panel: '0 12px 40px rgba(23, 30, 17, 0.12)',
      },
      backgroundImage: {
        grid: 'linear-gradient(to right, rgba(54,66,41,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(54,66,41,0.06) 1px, transparent 1px)',
      },
      backgroundSize: {
        grid: '28px 28px',
      },
    },
  },
  plugins: [],
};
