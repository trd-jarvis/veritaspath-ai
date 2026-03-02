# TrueRank Digital Psychographic Flywheel MVP

## Overview
This package implements the **Psychographic Lead Flywheel** for TrueRank Digital. It targets 5 key client segments across 40 US cities, generating highly relevant, "sabotage-style" landing pages.

## Contents

### 1. Psychographic Segments (`lib/segments.json`)
Contains the 5 core segments:
- **The Burned Skeptic**: Focus on transparency and trust.
- **The Invisible Expert**: Focus on authority and reputation.
- **The Lead-Starved Hustler**: Focus on volume and inbound demand.
- **The DIY Prisoner**: Focus on freedom from marketing tech.
- **The Plateaued Scaler**: Focus on breaking revenue ceilings.

### 2. Static Site Generator (`generate_truerank_flywheel.py`)
A Python script that:
- Reads `segments.json`.
- Iterates through 40 major US cities.
- Generates **200 static HTML files** in `public/truerank-psych-pages/`.
- Generates a **sitemap.xml** for SEO.
- **Usage:** `python3 generate_truerank_flywheel.py`

### 3. Next.js Dynamic Route (`app/revolutionizer/[slug]/page.tsx`)
A Next.js 15+ compatible React component for dynamic rendering.
- **Path:** `/revolutionizer/[segment]-[city]` (e.g., `/revolutionizer/skeptic-dallas`)
- **Features:** 
    - Dynamic City Insertion
    - Tailwind CSS styling
    - Responsive Design
    - Static Params Generation for build performance

### 4. White-Label Dashboard (`dashboard.html`)
A standalone HTML dashboard to visualize flywheel performance.
- **Psych Score:** 97
- **Active Pages:** 200
- **Real-time Charting:** Chart.js integration.

## Deployment Instructions

1. **Static Pages:**
   - Upload `public/truerank-psych-pages` to any static host (Vercel, Netlify, S3).
   - Ensure `sitemap.xml` is at the root.

2. **Next.js App:**
   - Copy `app` and `lib` folders to your Next.js project.
   - Run `npm run build` to generate static paths.
   - Deploy to Vercel.

3. **Validation:**
   - Check `sitemap.xml` for correct URL structures.
   - Verify mobile responsiveness on 5 different city pages.

## Test Plan
- [x] Segments Defined
- [x] Generator Script Created
- [x] 200 Pages Generated (Dry Run)
- [x] Dashboard UI Built
- [ ] Live Deployment (Pending Vercel Token)
