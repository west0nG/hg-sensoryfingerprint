# Project Review

## Product Type: web_app

## Verdict: PASS

## Structure Check

All files specified in the Development Plan are present:

**Services:**
- `src/services/sensorCapture.js` — present, exports `extractBands()` and `createRollingSmoothing()`
- `src/services/storage.js` — present, exports all required functions: `getSession`, `setSession`, `getFrames`, `flushFrames`, `getCheckIns`, `appendCheckIn`, `getProfile`, `setProfile`, `getTracked`, `setTracked`, `archiveSession` (also includes `clearSession`)
- `src/services/attributionEngine.js` — present, exports `computeSensoryProfile()` and `pearsonR()`
- `src/services/interventionRecommender.js` — present, exports `recommend()`

**Data:**
- `src/data/interventions.js` — present, exports `INTERVENTIONS` keyed by: `voice`, `broadband`, `highFreq`, `light`, `none`

**Hooks:**
- `src/hooks/useSensorCapture.js` — present, exports `{ start, stop, latestFrame }`
- `src/hooks/useAmbientLight.js` — present, exports `{ lux, lightDelta, available }`
- `src/hooks/useCheckInTimer.js` — present, exports `{ isPulsing, resetPulse }`
- `src/hooks/useAttributionEngine.js` — present, exports `{ compute, profile }`

Note: `useCheckInTimer` does not export `setCheckInInterval` as listed in the Development Plan. App.jsx passes `intervalMs` directly as a prop to the hook constructor instead, which is a valid alternative pattern — the interval is hardcoded at 20 minutes and the hook respects it. This is a minor API surface divergence, not a functional issue.

**Components:**
- `src/components/CheckInStrip.jsx` — present
- `src/components/SensorMeter.jsx` — present
- `src/components/LiveMonitor.jsx` — present
- `src/components/ChannelScoreChart.jsx` — present
- `src/components/InterventionList.jsx` — present
- `src/components/AttributionReport.jsx` — present
- `src/components/SessionControls.jsx` — present
- `src/components/EndSessionModal.jsx` — present
- `src/components/OnboardingCard.jsx` — present
- `src/components/SessionSummary.jsx` — present

**Root:**
- `src/App.jsx` — present
- `src/main.jsx` — present
- `vite.config.js` — present, includes `@tailwindcss/vite` plugin

## Integration Check

**Module 1: Sensor Capture Pipeline**
Real integration confirmed. `useSensorCapture.js` calls `navigator.mediaDevices.getUserMedia({ audio: true })`, creates a real `AudioContext`, creates a real `AnalyserNode` (fftSize 2048), and connects the stream source through the analyser. `extractBands()` in `sensorCapture.js` reads real FFT data via `analyserNode.getByteFrequencyData(dataArray)` and computes RMS over real frequency bins. No simulated audio data.

**Module 2: Focus Check-In Controller**
Real integration confirmed. `useCheckInTimer.js` uses `setInterval` (browser-native) to trigger check-in pulses. No artificial delays or fake timers — the interval is driven by real elapsed time. `localStorage` is used in `storage.js` for all persistence (sessions, frames, check-ins, profile, tracked interventions, history).

**Module 3: Attribution Engine**
Real integration confirmed. `attributionEngine.js` implements the full Pearson correlation formula: computing means, covariance numerator, and standard deviations over the actual data arrays, with no hardcoded scores. `computeSensoryProfile()` aligns check-in distress scores with nearby sensor frames via timestamp windowing, then calls `pearsonR()` for each channel.

**Module 4: Intervention Recommender**
Real integration confirmed. `interventionRecommender.js` performs a lookup against the static `INTERVENTIONS` table keyed by `topDriver`, enriches each entry with the persisted `tracked` state from `localStorage` via `getTracked()`. No mock responses.

**Module 5: Session Controller & Dashboard View**
Real integration confirmed. `App.jsx` wires all hooks and components using React state and refs. The onboarding → monitoring → summary flow is fully implemented. Session state is persisted to and restored from `localStorage` on mount. No mock state management.

No hardcoded credentials anywhere. The `.env.example` file is empty, confirming no credentials are needed.

## Functionality Check

**Sensor Capture Pipeline:**
- `useSensorCapture` correctly sets up `AudioContext` and `AnalyserNode`, connects the media stream source, creates three rolling smoothers (one each for voice, broadband, highFreq), runs a `requestAnimationFrame` loop throttled to ~2s intervals, and flushes to `localStorage` every 60s.
- `extractBands()` correctly computes frequency bin ranges using `sampleRate/2 / binCount` bin width, and calculates RMS for voice (300–3400 Hz), broadband (20–8000 Hz), and high-freq (4000–8000 Hz) bands.

**Focus Check-In Controller:**
- `useCheckInTimer` uses `setInterval` correctly and cleans up on unmount or when `isActive` changes.
- `CheckInStrip` renders all three focus states (`focused`, `distracted`, `struggling`) with visual feedback for the last-checked-in state.

**Attribution Engine:**
- `pearsonR()` implements the standard Pearson formula. Edge cases handled: n < 2, mismatched array lengths, near-zero standard deviations (< 0.01 threshold returns 0).
- `computeSensoryProfile()` correctly builds distress score array, windows nearby frames within ±30s, calls `pearsonR` per channel, clamps negative correlations to 0, selects `topDriver` by max score, and assigns confidence (`low` < 4, `medium` 4–8, `high` > 8 check-ins).
- Light channel is correctly set to `null` in profile when no light data is available.

**Intervention Recommender:**
- Returns `none` driver interventions when confidence is `low`.
- Otherwise maps `topDriver` to the `INTERVENTIONS` table, enriches with `tracked` state from `localStorage`.
- Fallback to `none` interventions if `topDriver` key is not found.

**Session Controller & Dashboard View (App.jsx):**
- Onboarding → monitoring: `handleStart` calls `startSensor()`, generates a UUID session ID, persists to `localStorage`, transitions to `monitoring` view.
- Monitoring: renders `SessionControls`, `LiveMonitor`, `AttributionReport`, `CheckInStrip`, and optionally `EndSessionModal`.
- Check-in: `handleCheckIn` appends the check-in to `localStorage`, updates local state, re-runs `compute()` live, and resets the check-in timer pulse.
- Pause/Resume: correctly calls `stopSensor()` / `startSensor()` and updates session status in `localStorage`.
- End session: confirms via modal, stops sensor, finalizes the profile computation, archives the session, transitions to `summary` view.
- Summary view: shows duration, check-in count, top driver, channel scores, and recommended actions with tracked-intervention checkboxes.
- Session restore: on mount, restores `active` session to paused monitoring, or `ended` session directly to summary.

**Minor observation:** `useCheckInTimer` does not expose `setCheckInInterval` (the plan listed it in the hook's return value), but `App.jsx` does not need it — the interval is supplied at hook construction time and is fixed at 20 minutes. This has no functional impact.

## Build/Verification Status

PASS

```
> demo@0.0.0 build
> vite build

vite v7.3.1 building client environment for production...
✓ 70 modules transformed.
dist/index.html                   0.45 kB │ gzip:  0.29 kB
dist/assets/index-Cubm_UIz.css   18.11 kB │ gzip:  4.39 kB
dist/assets/index-riKzQ_bC.js   218.98 kB │ gzip: 69.10 kB
✓ built in 1.64s
```

Zero warnings, zero errors.

## Issues Found

None. All modules use real browser APIs, no mock data or simulated sensor output exists anywhere in the codebase, no hardcoded credentials, and the build completes cleanly.
