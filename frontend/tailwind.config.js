/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0b1324',
        tide: '#0b8f8c',
        coral: '#f28c28',
        sand: '#f6efe4',
        dusk: '#17324d',
        aurora: '#6f86ff',
        mint: '#dff5ef',
        roseglass: '#fff4ef',
      },
      fontFamily: {
        display: ['Poppins', 'sans-serif'],
        body: ['Manrope', 'sans-serif'],
      },
      boxShadow: {
        panel: '0 24px 60px rgba(11, 19, 36, 0.12)',
        glass: '0 18px 45px rgba(23, 50, 77, 0.14)',
      },
      backgroundImage: {
        hero: 'radial-gradient(circle at 10% 10%, rgba(111,134,255,0.26), transparent 28%), radial-gradient(circle at 90% 12%, rgba(11,143,140,0.22), transparent 26%), radial-gradient(circle at 86% 82%, rgba(242,140,40,0.2), transparent 24%), linear-gradient(145deg, #f6efe4 0%, #f8fbff 46%, #eef8f6 100%)',
      },
      animation: {
        floatSlow: 'floatSlow 16s ease-in-out infinite',
        glowPulse: 'glowPulse 7s ease-in-out infinite',
      },
      keyframes: {
        floatSlow: {
          '0%, 100%': { transform: 'translate3d(0, 0, 0)' },
          '50%': { transform: 'translate3d(0, -12px, 0)' },
        },
        glowPulse: {
          '0%, 100%': { opacity: '0.7' },
          '50%': { opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
