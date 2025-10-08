import type { Config } from "tailwindcss"

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: '#323CFE',
        secondary: '#191464',
        accent: '#E1E0FF',
        background: '#FFFFFF',
        surface: '#F8F9FA',
        'text-primary': '#191464',
        'text-secondary': '#6B7280',
        border: '#E5E7EB',
        ring: '#323CFE',
        destructive: '#EF4444',
        muted: '#F3F4F6',
      },
      fontFamily: {
        sans: ['Public Sans', 'sans-serif'],
      },
      borderRadius: {
        lg: '0.5rem',
        md: '0.375rem',
        sm: '0.25rem',
      },
    },
  },
  plugins: [],
}
export default config