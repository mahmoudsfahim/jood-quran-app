/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Heritage Gilded Manuscript & Gold Palette for "جود"
        jood: {
          primary: '#85622C',
          primaryDark: '#6F4F1E',
          primaryLight: '#9E783A',
          goldAccent: '#C59B4B',
          goldLight: '#DFCA8E',
          parchment: '#FAF6EE',
          beige: '#F6F0DF',
          ivory: '#FAF8F2',
          tan: '#E8DAB2',
          goldMuted: '#CBA55B',
          warmBorder: '#DDD1B4',
          warmHighlight: '#F6EED8',
          slateBg: '#171512',
          slateCard: '#25211B',
          slateBorder: '#3B342B',
          blackBg: '#0A0A0A',
          blackCard: '#151515',
          blackBorder: '#262626',
        },
        jawad: {
          primary: '#85622C',
          primaryDark: '#6F4F1E',
          primaryLight: '#9E783A',
          sage: '#85622C',
          emerald: '#6F4F1E',
          dark: '#1E1910',
          nightBg: '#171512',
          nightSurface: '#25211B',
          nightCard: '#2C261F',
          nightBorder: '#3B342B',
          gold: '#C59B4B',
          goldLight: '#DFCA8E',
          cream: '#FAF6EE',
          creamSoft: '#F6F0DF',
          lightSage: '#F6EED8',
        }
      },
      fontFamily: {
        sans: ['"IBM Plex Sans Arabic"', 'system-ui', 'sans-serif'],
        quran: ['"Amiri Quran"', '"Scheherazade New"', 'Traditional Arabic', 'serif'],
        cairo: ['"Cairo"', '"IBM Plex Sans Arabic"', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 4px 18px -2px rgba(133, 98, 44, 0.08)',
        'floating': '0 8px 30px rgba(0, 0, 0, 0.16)',
        'drawer': '-10px 0 30px rgba(0, 0, 0, 0.22)',
      },
      borderRadius: {
        'modal': '24px',
      }
    },
  },
  plugins: [],
}
