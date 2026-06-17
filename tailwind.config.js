/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        primary: {
          50: '#FFF5EB',
          100: '#FFE6CC',
          200: '#FFCC99',
          300: '#FFB366',
          400: '#FF9933',
          500: '#FF8C42',
          600: '#E67329',
          700: '#CC5A19',
          800: '#B3470F',
          900: '#8C360A',
        },
        secondary: {
          50: '#E6F3F5',
          100: '#B3DDE2',
          200: '#80C7CF',
          300: '#4DB1BC',
          400: '#2A9BAA',
          500: '#2A7B88',
          600: '#236570',
          700: '#1D4F58',
          800: '#163940',
          900: '#102328',
        },
        accent: {
          50: '#FFFBE5',
          100: '#FFF4B8',
          200: '#FFED8A',
          300: '#FFE65C',
          400: '#FFDF2E',
          500: '#FFD93D',
          600: '#E6C22E',
          700: '#CCAC1F',
          800: '#B39510',
          900: '#8C7508',
        },
        cream: {
          50: '#FFFBF0',
          100: '#FFF8E7',
          200: '#FFF1D4',
          300: '#FFEAC1',
          400: '#FFE3AE',
          500: '#FFDC9B',
        },
      },
      fontFamily: {
        display: ['"Noto Sans SC"', 'system-ui', 'sans-serif'],
        body: ['"Noto Sans SC"', 'system-ui', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce-slow': 'bounce 2s infinite',
        'shake': 'shake 0.5s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'slide-down': 'slideDown 0.3s ease-out',
        'fade-in': 'fadeIn 0.3s ease-out',
        'scale-in': 'scaleIn 0.2s ease-out',
      },
      keyframes: {
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '25%': { transform: 'translateX(-5px)' },
          '75%': { transform: 'translateX(5px)' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideDown: {
          '0%': { transform: 'translateY(-20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.9)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
      boxShadow: {
        'card': '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
        'card-hover': '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
        'glow': '0 0 20px rgba(255, 140, 66, 0.3)',
      },
    },
  },
  plugins: [],
};
