/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  theme: {
    extend: {
      colors: {
        turquoise: '#26c6da',
        'deep-turquoise': '#0097a7',
        'sea-blue': '#26c6da', // Mapping sea-blue to turquoise
        'cold-blue': '#e0f7fa', // Mapping cold-blue to primary-50
        peach: '#ffe0b2',
        'dark-peach': '#ffccbc',
        navy: '#37474f',
        grey: '#90a4ae',
        'ice-white': '#f8fafc',
        primary: {
          50: '#e0f7fa',
          100: '#b2ebf2',
          200: '#80deea',
          300: '#4dd0e1',
          400: '#26c6da',
          500: '#00bcd4',
          600: '#00acc1',
          700: '#0097a7',
          800: '#00838f',
          900: '#006064',
        },
      },
    },
  },
  plugins: [],
}








