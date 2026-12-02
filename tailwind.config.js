/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cotton: '#F5C6D6',
        babypink: '#F9DDE5',
        cloud: '#FFF8F5',
        skyblue: '#91C9E8',
        digitalblue: '#477FC1',
        lavender: '#BDA7DC',
        aquapixel: '#79C9C8',
        cherry: '#D94B52',
        butter: '#F3D477',
        ink: '#25232B',
      },
      fontFamily: {
        pixelify: ['"Pixelify Sans"', 'system-ui', 'sans-serif'],
        vt: ['"VT323"', 'monospace'],
        mono: ['"Space Mono"', 'ui-monospace', 'monospace'],
        sans: ['"Inter"', 'Arial', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        hard: '4px 4px 0px #25232B',
        'hard-sm': '2px 2px 0px #25232B',
        'hard-lg': '6px 6px 0px #25232B',
        'hard-blue': '4px 4px 0px #477FC1',
        'hard-pink': '4px 4px 0px #F5C6D6',
        'hard-lavender': '4px 4px 0px #BDA7DC',
      },
      animation: {
        marquee: 'marqueeScroll 26s linear infinite',
        'float-y2k': 'floatY2K 4.5s ease-in-out infinite',
        'blink-rec': 'blinkRec 1.2s steps(2, start) infinite',
      },
      keyframes: {
        marqueeScroll: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        floatY2K: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        blinkRec: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.25' },
        },
      },
    },
  },
  plugins: [],
};
