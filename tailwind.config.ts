import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  darkMode: "class",
  theme: {
    extend: {
      screens: {
        xs: "400px",
      },
      colors: {
        ink: {
          950: "#050505",
          900: "#0a0a0b",
          850: "#0e0e10",
          800: "#141417",
          700: "#1c1c20",
          600: "#26262c",
        },
        volt: {
          DEFAULT: "#E8FF3A",
          50: "#FBFFD9",
          100: "#F5FFA3",
          200: "#F0FF66",
          300: "#ECFF3D",
          400: "#E8FF3A",
          500: "#C8E800",
          600: "#9CB800",
          700: "#6E8400",
        },
        acid: "#39FF88",
        neon: {
          purple: "#B967FF",
          pink: "#FF5CD1",
          red: "#FF4D5E",
          cyan: "#3FE0FF",
        },
        gold: "#FFC94D",
      },
      fontFamily: {
        display: [
          "var(--font-display)",
          "ui-sans-serif",
          "system-ui",
          "sans-serif",
        ],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
        body: ["var(--font-body)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        brutal: "6px 6px 0 0 #000",
        "brutal-volt": "8px 8px 0 0 #E8FF3A",
        "brutal-soft": "4px 4px 0 0 #000",
        glow: "0 0 40px rgba(232,255,58,0.35)",
        "glow-green": "0 0 40px rgba(57,255,136,0.3)",
        "glow-purple": "0 0 40px rgba(185,103,255,0.35)",
        "card-shadow": "12px 12px 0 0 #000",
      },
      backgroundImage: {
        "grid-faint":
          "linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)",
        "grid-volt":
          "linear-gradient(rgba(232,255,58,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(232,255,58,0.12) 1px, transparent 1px)",
        "diagonal-stripes":
          "repeating-linear-gradient(45deg, #E8FF3A 0, #E8FF3A 12px, #0a0a0b 12px, #0a0a0b 24px)",
        "diagonal-stripes-dark":
          "repeating-linear-gradient(45deg, rgba(232,255,58,0.1) 0, rgba(232,255,58,0.1) 8px, transparent 8px, transparent 16px)",
        "noise":
          "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.4'/%3E%3C/svg%3E\")",
      },
      animation: {
        marquee: "marquee 30s linear infinite",
        "marquee-reverse": "marquee-reverse 36s linear infinite",
        float: "float 6s ease-in-out infinite",
        "float-slow": "float 9s ease-in-out infinite",
        pulse: "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        scan: "scan 2.2s ease-in-out infinite",
        "spin-slow": "spin 14s linear infinite",
        shimmer: "shimmer 2s linear infinite",
        wiggle: "wiggle 1.2s ease-in-out infinite",
        "gradient-x": "gradient-x 6s ease infinite",
        blink: "blink 1s steps(2, start) infinite",
      },
      keyframes: {
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        "marquee-reverse": {
          "0%": { transform: "translateX(-50%)" },
          "100%": { transform: "translateX(0)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0) rotate(var(--float-rot, 0deg))" },
          "50%": { transform: "translateY(-14px) rotate(var(--float-rot, 0deg))" },
        },
        scan: {
          "0%, 100%": { transform: "translateY(-100%)", opacity: "0" },
          "50%": { transform: "translateY(0)", opacity: "1" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        wiggle: {
          "0%, 100%": { transform: "rotate(-3deg)" },
          "50%": { transform: "rotate(3deg)" },
        },
        "gradient-x": {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        blink: {
          "0%": { opacity: "1" },
          "50%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
      },
      letterSpacing: {
        tightest: "-0.05em",
        "mega": "0.08em",
      },
    },
  },
  plugins: [],
};

export default config;