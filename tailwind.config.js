/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'action-blue': '#3355F5',
        'action-blue-hover': '#2944D4',
        'canvas': '#FFFFFF',
        'canvas-alt': 'var(--page-bg)',
        'sidebar-dark': '#232323',
        'sidebar-hover': '#2E2E2E',
        'text-high': '#323232',
        'text-medium': '#737373',
        'text-light': '#9CA3AF',
        'border': '#DFDFDF',
        'border-light': '#E5E7EB',
        'success': '#10B981',
        'warning': '#F59E0B',
        'error': '#EF4444',
      },
      fontFamily: {
        heading: ['Garant', 'Google Sans', 'Plus Jakarta Sans', 'sans-serif'],
        body: ['Google Sans', 'Open Sans', 'sans-serif'],
        card: ['Google Sans', 'Inter', 'Plus Jakarta Sans', 'sans-serif'],
      },
      boxShadow: {
        '300': '0 0 0 1px rgba(41, 48, 56, 0.02), 0 4px 8px rgba(41, 48, 56, 0.05), 0 12px 24px rgba(41, 48, 56, 0.05)',
        '200': '0px 8px 16px rgba(41, 48, 56, 0.06)',
        '100': '0px 4px 8px rgba(41, 48, 56, 0.04)',
        'input': '0px 2px 4px rgba(0, 0, 0, 0.05)',
        'card': '0px 1px 3px rgba(0, 0, 0, 0.1), 0px 1px 2px rgba(0, 0, 0, 0.06)',
      },
      spacing: {
        '18': '4.5rem',
        '22': '5.5rem',
      },
      animation: {
        'shimmer': 'shimmer 2s infinite',
        'pulse-soft': 'pulse-soft 2s infinite',
        'slide-up': 'slide-up 0.3s ease-out',
        'fade-in': 'fade-in 0.4s ease-out',
      },
      keyframes: {
        shimmer: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
        'pulse-soft': {
          '0%, 100%': { transform: 'scale(1)', opacity: '1' },
          '50%': { transform: 'scale(1.05)', opacity: '0.9' },
        },
        'slide-up': {
          '0%': { transform: 'translateY(100%)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
      transitionDuration: {
        '400': '400ms',
        '500': '500ms',
      },
    },
  },
  plugins: [],
}
