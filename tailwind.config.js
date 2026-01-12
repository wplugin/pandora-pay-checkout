/** @type {import('tailwindcss').Config} */
export default {
  important: '#checkout-pandora-pay',
  purge: ['./index.html', './**/*.{vue,js,ts,jsx,tsx}'],
  content: [],
  theme: {
    extend: {
      // adicionar uma cor primary
      textColor: {
        primary: '#c746ef'
      },
      colors: {
        // primary: '#c746ef'
        primary: {
          '50': '#fcf4ff',
          '100': '#f8e8ff',
          '200': '#f0d0fe',
          '300': '#e7abfc',
          '400': '#da79f9',
          '500': '#c746ef',
          '600': '#ae26d3',
          '700': '#991db7',
          '800': '#79198f',
          '900': '#661a75',
          '950': '#42044e',
        }
      },
    },
  },
  plugins: [
      require('flowbite/plugin'),
  ],
}

