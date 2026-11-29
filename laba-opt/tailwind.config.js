/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: 'rgb(var(--gd-background-rgb) / <alpha-value>)',
        foreground: 'rgb(var(--gd-foreground-rgb) / <alpha-value>)',
        muted: {
          DEFAULT: 'rgb(var(--gd-muted-rgb) / <alpha-value>)',
          foreground: 'rgb(var(--gd-muted-foreground-rgb) / <alpha-value>)',
        },
      },
    },
  },
  plugins: [],
}
