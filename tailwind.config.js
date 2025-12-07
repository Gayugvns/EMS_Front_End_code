/** @type {import('tailwindcss').Config} */
export default {
  theme: {
    extend: {
      colors: {
        'corporate-gray': {
          50: '#f9fafb',
          900: '#111827',
          200: '#e5e7eb',
          300: '#d1d5db',
          500: '#6b7280',
        },
        primary: {
          50: '#eff6ff',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      }
    }
  }
}