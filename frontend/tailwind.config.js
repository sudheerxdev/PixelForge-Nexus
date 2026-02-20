/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        surface: 'var(--surface)',
        panel: 'var(--panel)',
        accent: 'var(--accent)',
        text: 'var(--text)',
        muted: 'var(--muted)',
        border: 'var(--border)'
      },
      fontFamily: {
        heading: ['"Sora"', 'sans-serif'],
        body: ['"Space Grotesk"', 'sans-serif']
      },
      boxShadow: {
        card: '0 16px 30px -20px rgba(16, 24, 40, 0.45)'
      }
    }
  },
  plugins: []
};
