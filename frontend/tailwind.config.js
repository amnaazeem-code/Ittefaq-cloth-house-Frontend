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
          forest: {
            DEFAULT: '#274334',
            50: '#F0F5F3',
            100: '#D9E8E2',
            200: '#B3D6C8',
            300: '#8DC4AD',
            400: '#66B292',
            500: '#274334', // base
            600: '#1F3629',
            700: '#17291E',
            800: '#0F1C13',
            900: '#071009',
          },
          olive: {
            DEFAULT: '#305343',
            50: '#F2F6F4',
            100: '#E0EAE5',
            200: '#C1D4CB',
            300: '#A2BEB1',
            400: '#83A897',
            500: '#305343', // base
            600: '#264236',
            700: '#1C3229',
            800: '#12221C',
            900: '#09120F',
          },
          sage: {
            DEFAULT: '#336157',
            50: '#F3F6F8',
            100: '#E2EBF0',
            200: '#C5D6E2',
            300: '#A8C1D4',
            400: '#8BACC6',
            500: '#336157', // base
            600: '#284E46',
            700: '#1D3B35',
            800: '#122824',
            900: '#091512',
          },
          tan: {
            DEFAULT: '#AF8F69',
            50: '#FCF7F2',
            100: '#F7EBE0',
            200: '#EED7C1',
            300: '#E5C3A2',
            400: '#DCAF83',
            500: '#AF8F69', // base
            600: '#917756',
            700: '#735F43',
            800: '#554730',
            900: '#372F1D',
          },
          khaki: {
            DEFAULT: '#948D61',
            50: '#F7F7F2',
            100: '#EBEAE0',
            200: '#D7D5C1',
            300: '#C3C0A2',
            400: '#AFAB83',
            500: '#948D61', // base
            600: '#7B7551',
            700: '#625D41',
            800: '#4A4531',
            900: '#312D21',
          },
          sand: {
            DEFAULT: '#FBD58A',
            50: '#FEFDF7',
            100: '#FCF8EB',
            200: '#F9F0D7',
            300: '#F6E8C3',
            400: '#F3E0AF',
            500: '#FBD58A', // base
            600: '#D1B475',
            700: '#A79360',
            800: '#7D724B',
            900: '#535136',
          },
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
