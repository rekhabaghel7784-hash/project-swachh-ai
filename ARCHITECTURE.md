# PROJECT SWACHH AI — System Architecture
**Tagline:** *Cleaner Streets, Smarter Cities.*  
**Target Region:** Jabalpur, Madhya Pradesh (Focus: Badanpur, Shakti Nagar, residential colonies, and local markets)

---

## 1. Architectural Overview

Project Swachh AI is a modular, full-stack-ready Smart City waste management web application built with **React + Vite (JavaScript)**, **Tailwind CSS**, **Leaflet + OpenStreetMap**, **Chart.js (`react-chartjs-2`)**, and **TensorFlow.js (`@tensorflow-models/mobilenet`)**.

### Key Architectural Principles
1. **Honest AI & Transparent Analytics**:
   - **Waste Classification** uses a real client-side deep learning CNN (**TensorFlow.js MobileNet v2**, pre-trained on ImageNet) to inspect uploaded images directly in the browser without exposing API keys. Raw model predictions and confidence scores are shown alongside the deterministic waste-category mapper (`Wet`, `Dry`, `Plastic`, `E-Waste`, `Hazardous`, `Recyclable`). When optional server-side `GEMINI_API_KEY` is configured on Vercel, `/api/classify` can optionally refine classification.
   - **AI Insights** explicitly separates **Rule-Based Analytics** (computed deterministically from live hotspots, complaints, and classifications) from **Generative AI Insights** (available when `/api/insights` is backed by a server-side `GEMINI_API_KEY`).
   - **Demo Data Transparency**: Seeded Jabalpur complaints, hotspots, collection routes, and reward leaderboard entries carry explicit `Demo Data` / `Sample Telemetry` badges.
2. **Privacy-by-Design**:
   - Citizens are never asked for sensitive personal information (no phone numbers, Aadhaar, email addresses, or exact home coordinates).
   - Complaints use generated tracking IDs (e.g., `SWC-JBP-1042`), optional non-identifying display aliases, and ward/landmark descriptions.
   - API keys are never prefixed with `VITE_` and never bundled into client JavaScript.
3. **Zero-Config Persistence + Optional API Backend**:
   - Browser persistence (`localStorage` with schema versioning + client-side image downscaling) ensures all citizen submissions, hotspot reports, recycling logs, and admin status changes persist across reloads on Vercel immediately.
   - Serverless endpoints in `/api/*` support Vercel deployment with optional AI upgrades.
   - A standalone `backend/` FastAPI + SQLite service is also included for Python/FastAPI deployments.

---

## 2. Directory Structure

```text
hack2skill/
├── api/                          # Vercel Serverless Functions (Node.js)
│   ├── health.js                 # Service & AI capability status check
│   ├── classify.js               # Optional server-side Vision AI proxy (uses server env key only)
│   └── insights.js               # Optional server-side AI Insights generator
├── backend/                      # Optional Python FastAPI + SQLite backend
│   ├── main.py                   # REST API for complaints, hotspots, rewards & route solver
│   └── requirements.txt
├── public/
│   └── favicon.svg               # Project Swachh AI leaf-pin emblem
├── src/
│   ├── components/
│   │   ├── common/               # Reusable UI badges, cards, error boundary, toast notifications
│   │   ├── layout/               # TopNavbar, Sidebar, MobileDrawer, AppShell
│   │   └── maps/                 # Leaflet Jabalpur map helpers & custom markers
│   ├── data/
│   │   └── jabalpurData.js       # Jabalpur wards (Badanpur, Shakti Nagar, etc.), sample hotspots, complaints & routes
│   ├── sections/
│   │   ├── HomeSection.jsx       # Landing overview, KPIs, quick actions, transparency notice
│   │   ├── CitizenPortalSection.jsx # Ward guides, segregation rules, quick citizen actions
│   │   ├── WasteClassificationSection.jsx # TensorFlow.js MobileNet v2 classifier + disposal guide
│   │   ├── HotspotMapSection.jsx # Interactive Leaflet map + report new hotspot workflow
│   │   ├── RouteOptimizationSection.jsx # Priority-aware Nearest-Neighbor + 2-Opt route optimizer
│   │   ├── ComplaintTrackingSection.jsx # Citizen complaint form (validated) + ID tracker
│   │   ├── RecyclingRewardsSection.jsx # Recycling logger, points, eco-tiers & demo leaderboard
│   │   └── AdminDashboardSection.jsx # Official dashboard, Chart.js analytics, complaint workflow & insights
│   ├── services/
│   │   ├── storageService.js     # Persistent localStorage store, CRUD operations & reset demo data
│   │   ├── wasteClassifierService.js # Real TensorFlow.js MobileNet v2 loader & ImageNet->Waste mapper
│   │   ├── routeOptimizerService.js # Haversine distance + priority-weighted Nearest-Neighbor + 2-Opt TSP
│   │   ├── insightsService.js    # Rule-based operational analytics + optional /api/insights fetch
│   │   └── imageUtils.js         # Client-side image validation & canvas compression
│   ├── App.jsx                   # Central state provider, section router, toast system
│   ├── index.css                 # Tailwind CSS + Leaflet styles + custom theme variables
│   └── main.jsx                  # React entry point
├── .env.example                  # Documented optional server environment variables
├── .gitignore
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── vercel.json                   # Vercel SPA + /api routing configuration
└── README.md
```

---

## 3. Core Module Flows

1. **AI Waste Classification**:
   `User Image Upload` -> `Validation (type/size)` -> `TensorFlow.js MobileNet v2 inference (client-side)` -> `Top-K ImageNet Labels` -> `Transparent Waste Category Mapper (6 classes)` -> `Disposal Action Card & History Log`
2. **Smart Collection Route Optimization**:
   `Active Collection Points + Reported Hotspots` -> `Priority Score (Overflowing > Reported > Routine)` -> `Depot Start (Jabalpur Municipal Yard)` -> `Priority-Tiered Nearest-Neighbor + 2-Opt Refinement` -> `Leaflet Polyline + Stop Sequence + Distance Saved`
3. **Citizen Complaint & Admin Loop**:
   `Citizen Form (validated, compressed photo)` -> `Persistent Store (Pending)` -> `Track by ID` <-> `Admin Dashboard (Pending -> In Progress -> Resolved)` -> `Live Analytics & AI Insights`

---

## 4. Visual Design System

- **Palette**:
  - Dark Forest Green: `#052E16` / `#064E3B` (Sidebar, deep headers, high-contrast surfaces)
  - Primary Emerald Green: `#16A34A` / `#15803D` (CTAs, active states, eco-accents)
  - Clean White & Soft Mint Surface: `#FFFFFF` & `#F4F9F6`
  - Semantic Status Colors: Amber (`Pending` / `Moderate`), Blue (`In Progress`), Emerald (`Resolved` / `Clean`), Crimson (`Overflowing Hotspot` / `Hazardous`)
- **Typography**: `Plus Jakarta Sans` (headings) + `Inter` (body/tables).
