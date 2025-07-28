/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  safelist: [
    'bg-my-black',
    'bg-my-white',
    'bg-watermelon',
    'hover:bg-watermelon',
    'text-my-light-grey',

    'text-my-black',
    'text-my-white',
    'text-watermelon',

    'border-my-black',
    'border-my-white',
    'border-my-light-grey',
    'bg-my-light-grey',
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
        'my-light-grey': '#cccccc',
      },
    },
  },
  plugins: [],
};
