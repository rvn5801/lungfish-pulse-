# 𓆞 Lungfish Pulse

> A public-facing visualization demo built on top of the [Lungfish environmental monitoring project](https://lung.fish/wastewater-dashboard/) — O'Connor Lab, University of Wisconsin–Madison.

**Live demo →** [https://rvn5801.github.io/lungfish-pulse-/](https://rvn5801.github.io/lungfish-pulse-/)

---

## Background — What is Lungfish?

Lungfish is an environmental surveillance program led by [Dave O'Connor](https://dho.pathology.wisc.edu/), [Marc Johnson](https://medicine.missouri.edu/faculty/marc-johnson-phd), and [Shelby O'Connor](https://slo.pathology.wisc.edu/) across UW–Madison and the University of Missouri.

The pipeline in plain English:

```
Weekly sewage sample (13 US cities)
  → Shipped to Marc Johnson's lab (Missouri)
  → 0.22μm filter → PEG virus concentration → nucleic acid extraction
  → Illumina NovaSeq sequencing (billions of short reads)
  → NVD pipeline (NCBI STAT + BLAST) — O'Connor's own metagenomics tool
  → RPB score per virus per city (reads per billion)
  → LabKey data warehouse
  → Public dashboard (updates nightly)
```

Total lag: **~2 weeks** from sample collection to dashboard. This is still 1–2 weeks ahead of clinical case reports — which is the core value of wastewater surveillance.

The long-term vision in O'Connor's own words: **"pathogen weather forecasts that make people safer and healthier"** — including as an affordable early warning system for low- and middle-income countries.

---

## What This Demo Does

The existing Lungfish dashboards are scientifically rigorous and built for researchers. This demo explores what a **public-facing communication layer** on top of that data could look like — one designed for county health workers, community partners, and non-technical stakeholders.

Two views:

### View 1 — Pathogen Weather Forecast

13 city cards, one per monitored sewershed. Each card shows:

- Overall activity level this week: **Clear / Low / Watch / Warning / Severe**
- Top 4 viruses with RPB bar indicators
- Activity badge using Lungfish's own documented RPB thresholds

| Virus | Low | Moderate | High | Very High |
|---|---|---|---|---|
| SARS-CoV-2 | 55 RPB | 145 RPB | 295 RPB | 960+ RPB |
| Influenza A | 9 RPB | 16 RPB | 30 RPB | 92+ RPB |
| Influenza B | 2 RPB | 6 RPB | 9 RPB | 17+ RPB |
| RSV | 3 RPB | 4 RPB | 8 RPB | 12+ RPB |
| Other viruses | 10 RPB | 30 RPB | 100 RPB | 300+ RPB |

Click any city card → jumps directly to that city's trend explorer.

### View 2 — Time / Space Trend Explorer

D3 line chart showing a selected virus's RPB signal across all 13 cities over 12 weeks simultaneously.

- Selected city = highlighted, animated draw-on line
- All other cities = gray background lines for comparison
- Click any city name on Y-axis to switch focus
- Select virus from left panel — chart re-renders instantly
- Designed to show how a pathogen signal moves through **time and space** — O'Connor's exact framing of the surveillance mission

---

## Data Transparency

| Element | Status | Source |
|---|---|---|
| City names | Real | Actual 13 Lungfish sewersheds |
| Virus names | Real | From Lungfish public dashboard (98 tracked) |
| RPB thresholds | Real | From Lungfish public documentation |
| Activity levels | Real | Minimal / Low / Moderate / High / Very High |
| RPB numbers | **Demo** | Realistically simulated with seasonal patterns |

The dashboard header clearly labels **DEMO** vs **LIVE** mode at all times.

**Why not real data?** The Lungfish dashboard publishes as an interactive HTML page, not a raw CSV endpoint directly fetchable by JavaScript. A production version would consume data directly from the Lungfish pipeline output or LabKey API. Replacing demo data = one function swap in `src/data/mockData.js`.

---

## Tech Stack

```
React 19 + Vite
D3 v7          — multi-city line charts, animated paths, axes
No backend     — fully static, deployed to GitHub Pages
```

```
src/
  data/
    mockData.js         — RPB thresholds, city list, demo data generator
  hooks/
    useLungfishData.js  — data fetch + city/virus pivot logic
  components/
    ForecastCard.jsx    — weather-style city card
    TrendChart.jsx      — D3 animated multi-city line chart
  App.jsx               — view routing, layout, state
```

---

## Run Locally

```bash
git clone https://github.com/rvn5801/lungfish-pulse-
cd lungfish-pulse-
npm install
npm run dev
# open http://localhost:5173
```

---

## What a Production Version Would Add

Gaps identified in the current Lungfish platform that this demo is designed to address:

- **Live data integration** — direct fetch from Lungfish CSV/LabKey export
- **Embeddable city widget** — iframe-ready card for community partner websites
- **Mobile-responsive layout** — field use by public health workers
- **Week-over-week alert flags** — notify when a city crosses a tier boundary
- **Cross-city co-detection** — highlight when multiple cities spike the same virus simultaneously (multi-site outbreak signal)
- **New sewershed onboarding UI** — supports the stated goal of expanding from 13 → 75 sites

---

## Disclaimer

This project is not affiliated with or endorsed by the Lungfish project or UW–Madison. All thresholds, city names, and virus lists are sourced from publicly available Lungfish documentation and dashboards.

Data sources: [Lungfish dashboard](https://dholab.github.io/public_viz/001-make-by-city-and-by-virus-dashboards/index.html) · [NVD pipeline](https://github.com/dholab/nvd) · [O'Connor Lab](https://dho.pathology.wisc.edu/)

---

Built by [Venkata Narayana Redrouthu](https://github.com/rvn5801) · MS Data Science 2025
