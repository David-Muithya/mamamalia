/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./*.html', './partials/**/*.html', './src/**/*.html', './assets/js/**/*.js'],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: '#0B2A6B',
          'navy-dark': '#071B47',
          blue: '#1E5BB8',
          'blue-light': '#4FA3E8',
          sky: '#EAF3FF',
          yellow: '#FFC107',
          'yellow-dark': '#E5A800',
          ink: '#1F2937',
          muted: '#6B7280',
          border: '#D6E4F7',
        },
      },
      fontFamily: {
        heading: ['Poppins', 'system-ui', 'sans-serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
        accent: ['Playfair Display', 'Georgia', 'serif'],
      },
      boxShadow: { card: '0 8px 24px rgba(11,42,107,.12)' },
      borderRadius: { xl2: '1.25rem' },
    },
  },
  plugins: [],
};
