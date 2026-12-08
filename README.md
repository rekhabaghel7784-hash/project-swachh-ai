# PROJECT SWACHH AI
**Tagline:** *Cleaner Streets, Smarter Cities.*

An AI-powered smart waste management, citizen reporting, and sanitation operations platform built for **Jabalpur, Madhya Pradesh** — with dedicated ward focus on **Badanpur, Shakti Nagar, residential colonies, and local markets**.

---

## Core Features

1. **AI Waste Classification (Real TensorFlow.js MobileNet v2)**:
   - Runs a real convolutional neural network directly in the user's browser (`@tensorflow/tfjs` + `@tensorflow-models/mobilenet`) without exposing API keys.
   - Displays raw ImageNet top-5 predictions and confidence percentages, transparently mapping items into **Wet Waste, Dry Waste, Plastic Waste, E-Waste, Hazardous Waste, and Recyclable Waste** with Jabalpur disposal recommendations.
   - Prompts manual citizen confirmation when an object does not match a known waste rule instead of guessing or faking AI detection.

2. **Jabalpur Garbage Hotspot Mapping (OpenStreetMap + Leaflet)**:
   - Color-coded markers for Collection Points, Overflowing Hotspots, Residential Colonies, Local Markets, and Reported Locations.
   - Filter by ward or waste condition, and report new hotspots by clicking directly on the Jabalpur map or selecting a ward.

3. **Smart Collection Route Optimization**:
   - Priority-aware Nearest-Neighbor and 2-Opt TSP heuristic solver starting from **Ranital Municipal Depot**.
   - Prioritizes critical overflowing hotspots and high-density focus wards (Badanpur, Shakti Nagar, Sadar Bazaar), displaying route sequence, Haversine distance, estimated distance saved, fuel, and load.

4. **Citizen Complaint System & Tracking**:
   - Privacy-first form (no phone numbers, Aadhaar, or unnecessary personal data) with photo compression, validation, and generated Tracking IDs (`SWC-JBP-*`).
   - Live status tracking across **Pending**, **In Progress**, and **Resolved**.

5. **Recycling Rewards & Leaderboard**:
   - Log recyclable material drops by weight, calculate demo Swachh Points and estimated CO2 saved, view eco-tiers, and track ward leaderboard rankings (demo transactions clearly labelled).

6. **Admin Dashboard & Operational Insights**:
   - Interactive **Chart.js** analytics (waste breakdown doughnut, ward complaint bar chart, weekly collection activity line chart).
   - Live complaint workflow (`Pending` -> `In Progress` -> `Resolved`) and hotspot clearance.
   - Clearly distinguishes **Rule-Based Demo Analytics** from optional **Server-Side AI Insights** (`/api/insights` when `GEMINI_API_KEY` is configured on Vercel).

---

## Tech Stack

- **Frontend:** React 18, Vite, JavaScript, Tailwind CSS, Lucide Icons
- **Maps:** Leaflet & React-Leaflet + OpenStreetMap
- **Charts:** Chart.js + `react-chartjs-2`
- **Client-Side AI:** TensorFlow.js (`@tensorflow/tfjs`) + `@tensorflow-models/mobilenet`
- **Serverless API (Vercel):** Node.js functions in `api/` (`health.js`, `insights.js`)
- **Optional Python Backend:** FastAPI + SQLite in `backend/`

---

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

### Optional FastAPI Backend (Python 3.10+)

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

---

## Deployment on Vercel & GitHub

1. Push this repository to GitHub:
   ```bash
   git init
   git add .
   git commit -m "feat: initial Project Swachh AI platform for Jabalpur"
   git branch -M main
   git remote add origin <your-github-repo-url>
   git push -u origin main
   ```
2. Import the GitHub repository in **Vercel** (auto-detected as **Vite** via `vercel.json`).
3. *(Optional)* Add `GEMINI_API_KEY` in **Vercel Project Settings -> Environment Variables** to enable server-side LLM operational summaries in `/api/insights`. Never prefix secret keys with `VITE_`.
