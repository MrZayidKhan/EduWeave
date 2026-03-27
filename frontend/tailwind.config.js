/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#07111f',
        tide: '#0f766e',
        coral: '#f97316',
        sand: '#f8f4ec',
        dusk: '#16324f',
      },
      fontFamily: {
        display: ['Poppins', 'sans-serif'],
        body: ['Manrope', 'sans-serif'],
      },
      boxShadow: {
        panel: '0 24px 60px rgba(7, 17, 31, 0.12)',
      },
      backgroundImage: {
        hero: 'radial-gradient(circle at top left, rgba(15, 118, 110, 0.35), transparent 35%), radial-gradient(circle at top right, rgba(249, 115, 22, 0.28), transparent 28%), linear-gradient(145deg, #f8f4ec 0%, #fdfcf8 55%, #e8f5f0 100%)',
      },
    },
  },
  plugins: [],
}
