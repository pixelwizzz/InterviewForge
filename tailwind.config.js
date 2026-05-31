/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bgBase: 'var(--bg-base)',
        bgSurface: 'var(--bg-surface)',
        bgDark: 'var(--bg-dark)',
        bgSidebar: 'var(--bg-sidebar)',
        bgCardDark: 'var(--bg-card-dark)',
        accent: 'var(--accent)',
        accentWarm: 'var(--accent-warm)',
        textPrimary: 'var(--text-primary)',
        textMuted: 'var(--text-muted)',
        textOnDark: 'var(--text-on-dark)',
      },
      fontFamily: {
        serif: ['var(--font-serif)', 'Georgia', 'serif'],
        sans: ['var(--font-sans)', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
      fontSize: {
        '2xs': '0.6875rem', // 11px
      },
      spacing: {
        'sidebar': '220px',
      },
    },
  },
  plugins: [],
};
