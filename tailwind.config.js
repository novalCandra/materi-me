/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        nunito: ['Nunito', 'sans-serif'],
      },
      colors: {
        brandRed: '#EF4444',
        brandRedDark: '#DC2626',
        brandRedDeep: '#B91C1C',
        brandRedLight: '#FEE2E2',
        brandRedGhost: '#FEF2F2',

        brandBlue: '#2563EB',
        brandBlueDark: '#1D4ED8',
        brandBlueDeep: '#1E3A8A',
        brandBlueLight: '#DBEAFE',
        brandBlueGhost: '#EFF6FF',

        duoGrayText: '#1E293B',
        duoGraySub: '#64748B',
        duoBorder: '#E2E8F0',
        duoBorderDark: '#CBD5E1',
        duoSurface: '#F8FAFC',
        duoSurfaceAlt: '#F1F5F9',
      },
      boxShadow: {
        'rwb-red': '0 4px 0 #B91C1C',
        'rwb-red-active': '0 0px 0 #B91C1C',
        'rwb-blue': '0 4px 0 #1E40AF',
        'rwb-blue-active': '0 0px 0 #1E40AF',
        'rwb-white': '0 4px 0 #CBD5E1',
        'duo-card': '0 4px 0 #E2E8F0',
        'duo-card-hover': '0 6px 0 #CBD5E1',
      },
      keyframes: {
        slideUpStagger: {
          from: { opacity: '0', transform: 'translateY(24px) scale(0.97)' },
          to: { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        floatIn: {
          from: { opacity: '0', transform: 'translateY(10px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        reveal: 'slideUpStagger 0.4s cubic-bezier(0.2, 0.9, 0.3, 1.2) forwards',
        'float-in': 'floatIn 0.25s ease-out forwards',
      },
    },
  },
  plugins: [],
}
