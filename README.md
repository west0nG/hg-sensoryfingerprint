# SensoryFingerprint

> Built by Hackathon Agents

## What is this?

**SensoryFingerprint** is a web app that helps open-office knowledge workers identify which specific sensory input — intelligible speech, broadband mechanical noise, ambient light fluctuation, or temp

## Solution

SensoryFingerprint replaces blanket environmental workarounds — noise-canceling headphones applied universally regardless of the actual trigger — with a personal attribution report that names the specific culprit behind each focus-loss event, so users apply the right intervention the first time instead of experimenting in the dark.

---

## Tech Stack

- **Framework**: React 18 + Vite 5
- **Key Dependencies**:
  - `react` / `react-dom` — UI rendering and component model
  - `vite` — fast dev server and production build bundler
  - `tailwindcss` — utility-first CSS for rapid layout and color-coded meter styling
  - `@tailwindcss/vite` — Tailwind v4 Vite plugin (no PostCSS config required)
  - `lucide-react` — icon set for UI chrome (pause, end session, checkmark icons)
  - `uuid` — generate unique `sessionId` values stored in `localStorage`
- **AI/API Strategy**: None. The product is entirely self-contained in the browser. All sensor access uses browser-native Web APIs (`getUserMedia`, `Web Audio API AnalyserNode`, `AmbientLightSensor` from Generic Sensor API). All persistence uses `localStorage`. No external API calls, no credentials required.
- **Build/Verify Command**: `npm run build` (Vite bundles to `dist/`; output is a static site)

---

## Getting Started

```bash
npm install
npm run dev
```

## Project Structure

```
demo/
├── index.html                          # Vite entry point; mounts <div id="root">
├── package.json                        # Dependencies and scripts
├── vite.config.js                      # Vite + Tailwind plugin config
├── tailwind.config.js                  # Tailwind content paths
├── .env.example                        # Empty — no environment variables required
└── src/
    ├── main.jsx                        # ReactDOM.createRoot; renders <App />
    ├── App.jsx                         # Root component; owns top-level state and routing between views
    ├── index.css                       # Tailwind base imports + custom animations (pulse keyframe)
    │
    ├── hooks/
    │   ├── useSensorCapture.js         # Web Audio API integration; emits SensorFrame objects
    │   ├── useAmbientLight.js          # Generic Sensor API / DeviceLightEvent integration (optional)
    │   ├── useCheckInTimer.js          # Interval timer; fires pulse event at configurable interval
    │   ├── useAttributionEngine.js     # Pearson correlation computation; returns SensoryProfile
    │   └── useSessionStorage.js        # localStorage read/write helpers; handles serialization
    │
    ├── components/
    │   ├── OnboardingCard.jsx          # First-visit explanation + "Start Monitoring" CTA
    │   ├── LiveMonitor.jsx             # Four horizontal bar meters (Voice, Broadband, HiFreq, Light)
    │   ├── SensorMeter.jsx             # Single animated bar meter with label and color threshold
    │   ├── CheckInStrip.jsx            # Persistent bottom strip with Focused/Distracted/Struggling buttons
    │   ├── AttributionReport.jsx       # Collapsible report panel; renders SensoryProfile
    │   ├── ChannelScoreChart.jsx       # Horizontal bar chart of per-channel Pearson r scores
    │   ├── InterventionList.jsx        # Ranked interventions with effort badges and "Tried" checkbox
    │   ├── SessionControls.jsx         # Session timer, Pause button, End Session button
    │   ├── EndSessionModal.jsx         # Confirmation modal before finalizing session
    │   └── SessionSummary.jsx          # Full-page summary view after session ends
    │
    ├── services/
    │   ├── sensorCapture.js            # Raw Web Audio API setup: AnalyserNode, FFT band extraction
    │   ├── attributionEngine.js        # Pure function: computeSensoryProfile(checkIns, frames) → SensoryProfile
    │   ├── interventionRecommender.js  # Pure function: recommend(topDriver, confidence) → Recommendation
    │   └── storage.js                  # Typed localStorage get/set/append helpers
    │
    └── data/
        └── interventions.js            # Static lookup table: topDriver → interventions[]
```

---

---

*This project was built autonomously by Hackathon Agents — an AI system that discovers problems, designs products, and builds demos without human intervention.*
