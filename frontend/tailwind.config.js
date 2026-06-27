/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          gold: {
            DEFAULT: '#C9A66B',
            50: '#FBF8F3',
            100: '#F5ECDB',
            200: '#EADBBF',
            300: '#DFC9A3',
            400: '#D4B887',
            500: '#C9A66B', // base
            600: '#B08E51',
            700: '#91723D',
            800: '#72572C',
            900: '#533F1F',
          },
          charcoal: {
            DEFAULT: '#2B2B2B',
            50: '#F6F6F6',
            100: '#E7E7E7',
            200: '#D1D1D1',
            300: '#B0B0B0',
            400: '#888888',
            500: '#5C5C5C',
            600: '#404040',
            700: '#2B2B2B', // base
            800: '#1C1C1C',
            900: '#0F0F0F',
          },
          cream: {
            DEFAULT: '#FAFAF8',
            hover: '#F2F2EC',
            darker: '#ECECE3',
          }
        }
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        'brand': '10px',
      },
      boxShadow: {
        'soft': '0 4px 20px rgba(0, 0, 0, 0.04)',
        'premium': '0 10px 30px rgba(0, 0, 0, 0.06)',
      }
    },
  },
  plugins: [],
}
