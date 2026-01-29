/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./app/**/*.{js,ts,vue}",
    "./components/**/*.{js,ts,vue}",
    "./pages/**/*.{js,ts,vue}"
  ],
  theme: {
    extend: {
      colors: {
        primary: '#3b82f6',
        secondary: '#64748b',
        accent: '#f59e0b'
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif']
      }
    }
  },
  plugins: []
}