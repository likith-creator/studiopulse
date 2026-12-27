/** @type {import('tailwindcss').Config} */
const k = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]
const ramp = (v) => Object.fromEntries(k.map((n, i) => [n, v.split(' ')[i]]))
const grey = ramp('#1b1b1e #232327 #2e2e33 #45454c #77777f #9a9aa2 #b8b8be #d2d2d6 #e6e6e9 #f2f2f4 #ffffff')
const tint = (a, b, c, m, l) => ramp(`${a} ${b} ${c} ${c} ${m} ${m} ${m} ${l} ${l} ${l} ${l}`)
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      backgroundColor: { white: '#151518' },
      colors: {
        slate: grey, indigo: grey, violet: grey,
        emerald: tint('#181b1a', '#202523', '#3a433f', '#9fb0a7', '#d3ddd8'),
        amber: tint('#1c1b18', '#272520', '#47433a', '#b3a98f', '#e2dccb'),
        rose: tint('#1d181a', '#292123', '#4a3b3f', '#b89ca1', '#e3d1d4'),
      },
    },
  },
  plugins: [],
}
