/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: '#6366f1',
        'primary-foreground': '#ffffff',
        secondary: '#f1f5f9',
        'secondary-foreground': '#0f172a',
        accent: '#06b6d4',
        'accent-foreground': '#0f172a',
        background: '#ffffff',
        foreground: '#0f172a',
        muted: '#f8fafc',
        'muted-foreground': '#64748b',
        card: '#ffffff',
        'card-foreground': '#0f172a',
        border: '#e2e8f0',
        input: '#e2e8f0',
        ring: '#6366f1',
        destructive: '#ef4444',
        'destructive-foreground': '#ffffff',
        'primary-dark': '#4096ff',
      },
      borderRadius: {
        DEFAULT: '12px',
      },
    },
  },
  plugins: [],
}