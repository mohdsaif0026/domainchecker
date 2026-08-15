# 🟡 CSDomain — Domain Availability Checker

> The domain discovery engine. Real RDAP/WHOIS verification. Zero guesswork.

CSDomain is a **real-time domain availability checker** and **brand-name generator** built with Next.js 16, React 19, and Tailwind CSS. Enter any brand name or keyword and it generates 100+ smart domain combinations across 17 TLDs, then verifies each one live against authoritative registry data — **no API keys required**.

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![React](https://img.shields.io/badge/React-19-blue?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.6-blue?logo=typescript)
![Tailwind](https://img.shields.io/badge/Tailwind-3.4-cyan?logo=tailwind-css)

<!-- 🖼️ BANNER -->
<p align="center">
  <img src="public/og.png" alt="CSDomain Banner" width="800" />
</p>

---

## 📸 Screenshots

| Hero / Landing Page | Live Scanner Feed |
|:---:|:---:|
| ![Hero](screenshots/hero.svg) | ![Scanner](screenshots/scanner.svg) |

| Results Dashboard | Domain Intelligence Stats |
|:---:|:---:|
| ![Results](screenshots/results.svg) | ![Stats](screenshots/stats.svg) |

| AI Ideas Engine | How It Works |
|:---:|:---:|
| ![Ideas](screenshots/ideas.svg) | ![HowItWorks](screenshots/how-it-works.svg) |

> **Note:** Mock screenshots are provided as SVG files in the `screenshots/` folder. To replace them with real screenshots, run `npm run dev`, open `http://localhost:3000`, capture each section, and save as `.png` in the same folder (then update the image links above).

---

## ✨ Features

- **🔍 Real-time availability verification** — Uses IANA RDAP bootstrap to query each TLD's own registry operator. 404 = available, 200 = registered. WHOIS TCP fallback when RDAP can't answer.
- **🧠 Smart domain generator** — Generates 127 combinations per search using prefixes (get, try, go…), suffixes (labs, hq, stack, studio…), two-word merges, and TLD variations.
- **📊 Brandability scoring (0–100)** — Every domain gets scored on length, pronunciation, memorability, TLD quality, keyword relevance, with spam/hyphen/number penalties.
- **🎯 Domain Intelligence stats** — Shortest available, best .com, best .ai, cheapest, most brandable, most memorable, best startup extension, Indian pick.
- **💡 AI Ideas engine** — Generates 50 creative alternative brand names and pre-scans two extensions each for availability.
- **📡 Live Scanner** — Sequential real-time RDAP/WHOIS sweep with an animated terminal-style feed.
- **🎨 Neo-brutalist UI** — Bold borders, hard shadows, neon-volt accent colors, animated marquee, scanning overlays, and a fully responsive design.
- **⚡ Performance-first** — Concurrency-capped registry queries (15 parallel), per-host rate pacing, in-memory TTL cache with disk persistence, sliding-window rate limiter.
- **🔒 No API keys needed** — Runs entirely on public RDAP + WHOIS protocols. Optional env vars for registrar APIs and tuning.

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router, Turbopack) |
| UI | React 19, Tailwind CSS 3.4 |
| Animation | Framer Motion 11 |
| Icons | Lucide React |
| Fonts | Unbounded, Space Grotesk, JetBrains Mono (Google Fonts) |
| Language | TypeScript 5.6 |
| Verification | IANA RDAP bootstrap + WHOIS TCP:43 fallback |
| Caching | In-memory TTL cache + disk persistence (`.cache/`) |

---

## 📁 Project Structure

```
domain-checker/
├── src/
│   ├── app/
│   │   ├── layout.tsx              # Root layout, fonts, metadata
│   │   ├── page.tsx                # Main page (orchestrates all sections)
│   │   ├── globals.css             # Global styles, neo-brutalist components
│   │   └── api/
│   │       ├── check/route.ts      # Single-domain live check endpoint
│   │       ├── search/route.ts     # Full search endpoint (generate + verify + score)
│   │       └── ideas/route.ts      # Creative ideas endpoint
│   ├── components/
│   │   ├── hero.tsx                # Hero section with animated typewriter
│   │   ├── nav.tsx                 # Sticky nav with scroll progress bar
│   │   ├── search-bar.tsx          # Search input with history & validation
│   │   ├── scanner.tsx             # Live terminal-style scanner feed
│   │   ├── scanning-overlay.tsx    # Full-screen scan animation
│   │   ├── results-dashboard.tsx   # Filterable/sortable results grid
│   │   ├── domain-card.tsx         # Individual domain result card
│   │   ├── stats-summary.tsx       # Count-up summary stats
│   │   ├── stats.tsx               # Domain Intelligence tiles
│   │   ├── ideas.tsx               # AI Ideas grid
│   │   ├── empty-state.tsx         # Pre-search placeholder
│   │   ├── how-it-works.tsx        # 4-step explainer
│   │   ├── marquee.tsx             # Scrolling text marquee
│   │   ├── footer.tsx              # Footer with links & socials
│   │   └── ui/
│   │       ├── score-ring.tsx      # Animated circular score gauge
│   │       ├── section-heading.tsx # Reusable section header
│   │       └── tag.tsx             # Colored tag component
│   └── lib/
│       ├── checker.ts              # Core: RDAP → WHOIS → DNS check pipeline
│       ├── rdap.ts                 # IANA RDAP bootstrap + per-registry pacing
│       ├── whois.ts                # WHOIS TCP:43 fallback parser
│       ├── dns.ts                  # Supporting DNS context (A/AAAA/MX/NS)
│       ├── generator.ts            # Domain name generator + normalizer
│       ├── scorer.ts               # Brandability scoring engine
│       ├── search.ts               # Full search orchestrator + ideas generator
│       ├── cache.ts                # TTL cache with LRU eviction + disk persistence
│       ├── ratelimit.ts            # Sliding-window rate limiter
│       ├── constants.ts            # TLDs, prefixes, suffixes, config
│       ├── types.ts                # Shared TypeScript types
│       ├── hooks.ts                # React hooks (debounce, count-up, copy, favorites)
│       └── utils.ts                # Utility functions (cn, formatters)
├── public/                          # Static assets (favicon, og.png, manifest)
├── .env.example                     # Environment variable template
├── next.config.mjs                  # Next.js config
├── tailwind.config.ts               # Tailwind theme (neon colors, animations)
├── tsconfig.json                    # TypeScript config
└── package.json
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js 18.18+** (recommended 20+)
- **npm** (or pnpm/yarn)

### Installation & Local Development

```bash
# 1. Clone the repository
git clone https://github.com/mohdsaif0026/domain-checker.git
cd domain-checker

# 2. Install dependencies
npm install

# 3. (Optional) Copy environment file
cp .env.example .env

# 4. Start the dev server
npm run dev
```

Open **http://localhost:3000** in your browser.

### Production Build

```bash
# Build for production
npm run build

# Start the production server
npm start
```

### Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start dev server with Turbopack |
| `npm run build` | Production build |
| `npm start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | TypeScript type checking (no emit) |

---

## ⚙️ Environment Variables

All variables are **optional**. The app runs fully without any configuration using public RDAP/WHOIS.

```env
# Optional: override the RDAP bootstrap URL (defaults to IANA)
# RDAP_BOOTSTRAP_URL=https://data.iana.org/rdap/dns.json

# Cache + rate limits (optional overrides)
# RATE_LIMIT_MAX=40
# RATE_LIMIT_WINDOW_MS=60000
# CACHE_TTL_MS=3600000
```

See [`.env.example`](.env.example) for the full template.

---

## 🔍 How Verification Works

```
User searches "saiftech"
        │
        ▼
  ┌─────────────┐
  │  Generator   │  → 127 domain combinations (prefixes, suffixes, 17 TLDs)
  └──────┬──────┘
         ▼
  ┌─────────────┐
  │   Checker    │  Concurrency cap: 15 parallel checks
  └──────┬──────┘
         ▼
   ┌─────────────────────────────────────────┐
   │  1. RDAP (primary)                       │
   │     IANA bootstrap → TLD registry        │
   │     404 = AVAILABLE · 200 = REGISTERED   │
   │     429 = retry w/ exponential backoff   │
   ├─────────────────────────────────────────┤
   │  2. WHOIS (fallback)                     │
   │     TCP:43 to TLD's WHOIS server         │
   │     Parse "no match" = available         │
   ├─────────────────────────────────────────┤
   │  3. DNS (context only)                   │
   │     A/AAAA/MX/NS — never decides status  │
   └─────────────────────────────────────────┘
         ▼
  ┌─────────────┐
  │   Scorer     │  Brandability 0-100 with penalties & bonuses
  └──────┬──────┘
         ▼
  ┌─────────────┐
  │   Response   │  Scored + sorted + stats + alternatives
  └─────────────┘
```

---

## 🌐 Supported TLDs

`.com` · `.io` · `.ai` · `.dev` · `.app` · `.co` · `.in` · `.org` · `.net` · `.me` · `.tech` · `.pro` · `.cloud` · `.store` · `.online` · `.site` · `.xyz`

---

## 📤 Upload to GitHub — Step by Step

### Step 1: Initialize Git (if not already)

```bash
cd domain-checker
git init
git add .
git commit -m "Initial commit: CSDomain — domain availability checker"
```

### Step 2: Create a Repository on GitHub

1. Go to [github.com/new](https://github.com/new)
2. **Repository name:** `domain-checker`
3. **Description:** `Real-time domain availability checker with RDAP/WHOIS verification, brand scoring, and AI idea generation`
4. Set to **Public** (or Private if you prefer)
5. **Don't** check "Add a README" or ".gitignore" (we already have them)
6. Click **Create repository**

### Step 3: Connect and Push

```bash
# Add the remote (replace USERNAME with your GitHub username)
git remote add origin https://github.com/mohdsaif0026/domain-checker.git

# Rename branch to main (if needed)
git branch -M main

# Push to GitHub
git push -u origin main
```

### Step 4: Verify

- Open `https://github.com/mohdsaif0026/domain-checker` — your code should be there
- The `README.md` will render automatically on the repo homepage

### Optional: Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy from project root
vercel

# Follow the prompts — Vercel auto-detects Next.js
```

Or connect the GitHub repo via [vercel.com/new](https://vercel.com/new) for automatic deploys on every push.

---

## 📄 License

This project is open source. Feel free to use, modify, and distribute.

---

## 👤 Author

**Mohd Saif**
- GitHub: [@mohdsaif0026](https://github.com/mohdsaif0026)

---

<p align="center">
  <strong>Find Your Next Domain.</strong> 🔍✨
</p>