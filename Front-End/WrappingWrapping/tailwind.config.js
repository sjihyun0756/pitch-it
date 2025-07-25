/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  safelist: [
    'bg-my-black',
    'bg-my-white',
    'bg-watermelon',
    'hover:bg-watermelon',
  ],
  theme: {
    extend: {
      fontFamily: {
        pretendard: ['Pretendard', 'sans-serif'],
      },
      colors: {
        watermelon: '#FC6C86',
        'watermelon-light': '#FF91A5',
        'button-bg-disabled': '#40353A',
        'button-border-disabled': '#8C616D',
        'my-black': '#303030',
        'my-white': '#F0F0F0',
      },
    },
  },
  plugins: [],
};
