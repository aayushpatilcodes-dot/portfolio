# Aayush Patil — AI & ML Engineer Portfolio

Personal portfolio of **Aayush Dinesh Patil**, final-year B.E. (Artificial Intelligence & Machine Learning) student in Mumbai, focused on RAG systems, real-time computer vision and autonomous drone perception.

**Live site:** https://aayushpatilcodes-dot.github.io/portfolio/ (after GitHub Pages is enabled, see [Deployment](#deployment))

## Highlights

- Light, futuristic design system: pearl-white surfaces, muted electric blue, lavender and cyan accents, glass cards with gradient hairline borders
- Animated hero with a canvas "neural field", rotating focus areas and floating credential chips
- Bento grid of five featured projects, each with its own hand-drawn SVG cover and an accessible case-study dialog
- Sticky glass navbar with an animated active-section indicator and a mobile menu
- Achievements, certifications, education and internship timelines
- Résumé download (the real PDF, served from `public/`)
- Contact form that opens the visitor's email app with the message pre-filled (no backend, no API keys)
- SEO and Open Graph metadata, JSON-LD, favicon, custom 404 page
- Respects `prefers-reduced-motion`; keyboard-navigable with skip link, focus rings and a focus-trapped dialog

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | React 18 + Vite |
| Styling | Tailwind CSS v4 (design tokens in `src/index.css`) |
| Motion | Framer Motion |
| Icons | Lucide React (+ inline GitHub/LinkedIn marks) |
| Hosting | GitHub Pages via GitHub Actions |

## Project structure

```text
.
├── .github/workflows/deploy.yml   # Build + deploy to GitHub Pages on push to main
├── index.html                     # SEO / Open Graph metadata
├── public/
│   ├── Aayush_Patil_AI_Engineer_Resume.pdf
│   ├── images/                    # Optimised portrait (480/800px, WebP + JPEG)
│   ├── og-image.jpg, favicon.svg, apple-touch-icon.png
│   └── 404.html
└── src/
    ├── data/profile.js            # Profile, skills, achievements, education (from the résumé)
    ├── data/projects.js           # The five featured projects (from each repository)
    ├── components/                # Navbar, Hero, About, Skills, Projects, Achievements, Education, Contact, Footer
    ├── App.jsx
    ├── main.jsx
    └── index.css
```

All content lives in `src/data/`. To update the site, edit those files; the components only render them.

## Run locally

Requires Node.js 20+.

```bash
npm install
npm run dev        # http://localhost:5173
```

Production build and preview, using the same base path as GitHub Pages:

```bash
BASE_PATH=/portfolio/ npm run build
npx vite preview --base /portfolio/
```

## Deployment

`.github/workflows/deploy.yml` builds the site and publishes `dist/` to GitHub Pages on every push to `main` (it can also be run by hand from the Actions tab).

One-time setup in the repository on GitHub:

1. **Settings → Pages → Build and deployment → Source: GitHub Actions.**
2. GitHub Pages on a **private** repository needs a paid plan (GitHub Pro or higher). On the free plan, make the repository public first (**Settings → General → Danger Zone → Change visibility**).
3. Merge to `main` (or run the workflow manually). The site is then served at `https://aayushpatilcodes-dot.github.io/portfolio/`.

The build reads `BASE_PATH`, which the workflow sets to `/<repository-name>/`, so asset and résumé URLs resolve correctly under the project path.

## Featured projects

- [network-support-assistant](https://github.com/aayushpatilcodes-dot/network-support-assistant): document-grounded RAG assistant with hybrid retrieval and citations
- [IROC-2026](https://github.com/aayushpatilcodes-dot/IROC-2026): YOLOv8 + DINOv2 terrain perception for an autonomous drone (ISRO IRoC-U 2026)
- [SIH-2025](https://github.com/aayushpatilcodes-dot/SIH-2025): real-time crowd intelligence for a fog-screen drone (Smart India Hackathon 2025 Finalist)
- [ai-meeting-followup-agent](https://github.com/aayushpatilcodes-dot/ai-meeting-followup-agent): LLM agent that extracts action items and follows up
- [darukaa-earth](https://github.com/aayushpatilcodes-dot/darukaa-earth): full-stack geospatial platform for carbon & biodiversity projects
