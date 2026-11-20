/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['selector', '[data-theme="dark"]'],
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./src/cloned-pages/**/*.{html,js}",
  ],
  theme: {
    extend: {
      screens: {
        'xs': '521px',
        '3xl': '1920px',
      },
      fontSize: {
        s: '12px',
        xs: '14px',
        sm: '16px',
        md: '18px',
        md2: '20px',
        lg: '22px',
        xl: '24px',
        '2xl': '28px',
        '3xl': '32px',
        '4xl': '36px',
        '5xl': '45px',
      },
      aspectRatio: {
        card: '1000 / 1618',
        media: '3 / 4'
      },
      colors: {
        primary: {
          DEFAULT: '#36499B',
          default: '#36499B',
          hover: '#2e3e84',
          50: '#E1EAF8',
          100: '#F1F3FA',
          200: '#E0E3F4',
          300: '#C7CEEB',
          700: '#36499B',
          800: '#2e3e84',
          900: '#19386a'
        },
        secondary: {
          DEFAULT: '#F2F6FC',
          50: '#e1eaf8',
          100: '#baceef',
        },
        success: '#22BC4D',
        danger: '#EA3540',
        alert: '#FF7A00',
        warning: {
          DEFAULT: '#FF7A00',
          10: '#FFF3D3',
          20: '#F7D9A4'
        },
        link: '#2772F0',
        bgLayout: '#F3F4F5',
        grayscale: {
          50: '#FCFCFC',
          60: '#DEE3E7',
          70: '#777E90',
          100: '#777E90',
          200: '#999999',
          300: '#C4C4C4',
          400: '#E6E8EC',
          500: '#FFFFFF',
          700: '#353945',
          800: '#232323',
          900: '#1F1F1F'
        },
        neutral: {
          DEFAULT: '#777e90',
          default: '#777e90',
          50: '#fafafa',
          100: '#f5f5f5',
          200: '#e5e5e5',
          400: '#a3a3a3',
          800: '#23262f',
        },
        base: {
          gray: {
            10: '#f2f6fc',
            20: '#f2f6fc',
            30: '#b2bbc7',
            40: '#777e90',
            50: '#E6E8EC',
            60: '#B1B5C3',
            70: '#F2F6FC'
          },
          blue: {
            10: '#36499B',
            20: '#E1EAF8',
            30: '#2772F0',
            40: '#DAECFF'
          }
        }
      },
      fontFamily: {
        sans: ['Poppins', 'Noto Sans JP', 'Inter', 'system-ui', 'sans-serif'],
        poppins: ['Poppins', 'sans-serif'],
        jp: ['Noto Sans JP', 'Poppins', 'sans-serif'],
        staatliches: ['Staatliches', 'cursive', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace']
      },
      lineHeight: {
        xsm: '20px',
        sm: '24px',
        md: '28px',
        lg: '32px',
        xl: '36px',
        '2xl': '40px',
        '3xl': '44px',
        '4xl': '52px'
      }
    },
  },
  plugins: [
    function ({ addComponents }) {
      addComponents({
        '.heading-medium-24': { fontSize: '24px', lineHeight: '150%', letterSpacing: '-0.02em', fontWeight: 500 },
        '.heading-medium-20': { fontSize: '20px', lineHeight: '150%', letterSpacing: '-0.02em', fontWeight: 500 },
        '.heading-medium-16': { fontSize: '16px', lineHeight: '150%', letterSpacing: '-0.02em', fontWeight: 500 },
        '.title-medium-20': { fontSize: '20px', lineHeight: '150%', letterSpacing: '-0.02em', fontWeight: 500 },
        '.title-medium-16': { fontSize: '16px', lineHeight: '150%', letterSpacing: '-0.02em', fontWeight: 500 },
        '.title-semibold-16': { fontSize: '16px', lineHeight: '150%', letterSpacing: '-0.02em', fontWeight: 600 },
        '.title-semibold-14': { fontSize: '14px', lineHeight: '150%', letterSpacing: '-0.02em', fontWeight: 600 },
        '.body-medium-16': { fontSize: '16px', lineHeight: '150%', letterSpacing: '-0.02em', fontWeight: 500 },
        '.body-regular-16': { fontSize: '16px', lineHeight: '150%', letterSpacing: '-0.02em', fontWeight: 400 },
        '.body-medium-14': { fontSize: '14px', lineHeight: '150%', letterSpacing: '-0.02em', fontWeight: 500 },
        '.body-regular-14': { fontSize: '14px', lineHeight: '150%', letterSpacing: '-0.02em', fontWeight: 400 },
        '.body-medium-12': { fontSize: '12px', lineHeight: '150%', letterSpacing: '-0.02em', fontWeight: 500 },
        '.label-regular-14': { fontSize: '14px', lineHeight: '150%', letterSpacing: '-0.02em', fontWeight: 400 },
        '.label-regular-12': { fontSize: '12px', lineHeight: '150%', letterSpacing: '-0.02em', fontWeight: 400 },
        '.button-medium-14': { fontSize: '14px', lineHeight: '150%', letterSpacing: '-0.02em', fontWeight: 500 },
        '.button-semibold-14': { fontSize: '14px', lineHeight: '150%', letterSpacing: '-0.02em', fontWeight: 600 }
      })
    }
  ],
  safelist: [
    'lg:w-[90%]',
    'lg:mx-auto',
    'lg:mt-5',
    'lg:px-4',
    'lg:pl-[340px]',
    'lg:pl-[88px]',
    'lg:pl-[80px]',
    'lg:w-[340px]',
    'lg:w-[80px]',
    'lg:w-[88px]'
  ]
}
