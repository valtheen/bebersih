/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          blue: '#1A202C',
          light: '#3B82F6',
        },
        accent: {
          yellow: '#FCD34D',
          green: '#10B981',
        },
      },
    },
  },
  plugins: [],
}
