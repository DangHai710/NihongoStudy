import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          green: '#2ECC71',
          greenDark: '#1A9950',
          greenLight: '#A8F0C6',
          greenPale: '#E8FBF0',
          blue: '#3498DB',
          blueDark: '#1A6FA8',
          blueLight: '#AED6F1',
          bluePale: '#EBF5FB',
        },
      },
      fontFamily: {
        sans: ['"Be Vietnam Pro"', 'sans-serif'],
        jp: ['"Noto Sans JP"', 'sans-serif'],
        game: ['"Nunito"', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
export default config;
