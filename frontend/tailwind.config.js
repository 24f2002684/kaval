/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        obsidian: {
          950: '#040914',
          900: '#060E1C',
          800: '#0B172B',
          700: '#11223E',
          600: '#193156',
        },
        brand: {
          blue: '#0070FF',
          sky: '#0EA5E9',
          cyan: '#00E5D4',
          deep: '#0047B3',
        },
        navy: {
          950: '#040914',
          900: '#060E1C',
          800: '#0B172B',
          700: '#11223E',
          600: '#193156',
        },
        teal: {
          deep: '#0070FF',
          DEFAULT: '#0070FF',
          bright: '#00E5D4',
          light: '#0B1F3A',
        },
        amber: {
          warning: '#FFB020',
          light: '#291D05',
        },
        red: {
          danger: '#E5484D',
          light: '#2A0B0E',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace']
      },
      boxShadow: {
        'glass-sm': 'inset 0 1px 0 0 rgba(255, 255, 255, 0.1), 0 4px 16px rgba(0, 0, 0, 0.4)',
        'glass-md': 'inset 0 1px 0 0 rgba(255, 255, 255, 0.12), 0 8px 32px rgba(0, 0, 0, 0.5)',
        'glass-lg': 'inset 0 1px 0 0 rgba(255, 255, 255, 0.15), 0 16px 48px rgba(0, 0, 0, 0.65)',
        'glow-sky': '0 0 24px rgba(14, 165, 233, 0.35)',
        'glow-cyan': '0 0 28px rgba(0, 229, 212, 0.35)',
        'glow-blue': '0 0 32px rgba(0, 112, 255, 0.4)',
      }
    },
  },
  plugins: [],
}
