/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // New immersive palette
        'sky-blue': '#5BA8FF',
        'deep-blue': '#1E3C72',
        'golden': '#FFD37A',
        'gold-deep': '#E5B84C',
        'lavender': '#C8B6FF',
        'forest': '#3E7C59',
        'sky-light': '#8EC5FF',
        'sky-dark': '#3A7BD5',
        'ocean': '#4A90A4',
        
        // Shadcn defaults
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive) / <alpha-value>)",
          foreground: "hsl(var(--destructive-foreground) / <alpha-value>)",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
      },
      fontFamily: {
        serif: ['Cormorant Garamond', 'serif'],
        sans: ['Inter', 'sans-serif'],
      },
      fontSize: {
        'hero': 'clamp(48px, 8vw, 120px)',
        'h2': 'clamp(36px, 5vw, 72px)',
        'h3': 'clamp(28px, 3vw, 48px)',
        'body': 'clamp(16px, 1.2vw, 20px)',
      },
      borderRadius: {
        'card': '24px',
        'card-lg': '32px',
        xl: "calc(var(--radius) + 4px)",
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        xs: "calc(var(--radius) - 6px)",
      },
      boxShadow: {
        'glow': '0 0 40px rgba(255, 211, 122, 0.4)',
        'glow-lg': '0 0 80px rgba(255, 211, 122, 0.5)',
        'card': '0 20px 60px rgba(0, 0, 0, 0.3)',
        'float': '0 30px 80px rgba(0, 0, 0, 0.4)',
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "float": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-20px)" },
        },
        "pulse-glow": {
          "0%, 100%": { opacity: "0.5", boxShadow: "0 0 40px rgba(255, 211, 122, 0.4)" },
          "50%": { opacity: "0.8", boxShadow: "0 0 60px rgba(255, 211, 122, 0.6)" },
        },
        "shimmer": {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "float": "float 6s ease-in-out infinite",
        "pulse-glow": "pulse-glow 4s ease-in-out infinite",
        "shimmer": "shimmer 3s infinite",
      },
      backgroundImage: {
        'gradient-hero': 'linear-gradient(180deg, #1E3C72 0%, #5BA8FF 50%, #8EC5FF 100%)',
        'gradient-sunrise': 'linear-gradient(180deg, #FFD37A 0%, #FFA07A 50%, #C8B6FF 100%)',
        'gradient-ocean': 'linear-gradient(180deg, #4A90A4 0%, #5BA8FF 50%, #8EC5FF 100%)',
        'gradient-golden': 'linear-gradient(180deg, #1E3C72 0%, #3A7BD5 30%, #FFD37A 100%)',
        'gradient-sky': 'linear-gradient(180deg, #E8F4FF 0%, #C8E0FF 50%, #A8D0FF 100%)',
        'gradient-radial': 'radial-gradient(ellipse at center, var(--tw-gradient-stops))',
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}
