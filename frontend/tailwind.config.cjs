/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Aqui você define o seu verde! 
        // #10b981 é um verde esmeralda bem profissional. 
        // Se quiser mais neon/cyberpunk, pode usar #00e57b
        primary: "#10b981", 
      }
    },
  },
  plugins: [],
}