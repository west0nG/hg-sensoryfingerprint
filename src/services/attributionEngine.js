// Pure Pearson correlation-based sensory attribution engine

import { recommend } from './interventionRecommender.js';

const FOCUS_STATE_DISTRESS = {
  focused: 0,
  distracted: 1,
  struggling: 2,
};

/**
 * Computes the Pearson correlation coefficient between two arrays.
 *
 * @param {number[]} xs
 * @param {number[]} ys
 * @returns {number} Correlation in [-1, 1], or 0 on degenerate input
 */
export function pearsonR(xs, ys) {
  const n = xs.length;
  if (n < 2 || ys.length < 2 || n !== ys.length) return 0;

  const meanX = xs.reduce((a, b) => a + b, 0) / n;
  const meanY = ys.reduce((a, b) => a + b, 0) / n;

  let numerator = 0;
  let varX = 0;
  let varY = 0;

  for (let i = 0; i < n; i++) {
    const dx = xs[i] - meanX;
    const dy = ys[i] - meanY;
    numerator += dx * dy;
    varX += dx * dx;
    varY += dy * dy;
  }

  const stdX = Math.sqrt(varX / n);
  const stdY = Math.sqrt(varY / n);

  if (stdX < 0.01 || stdY < 0.01) return 0;

  return numerator / (n * stdX * stdY);
}

/**
 * Computes a SensoryProfile from check-in and sensor frame data.
 *
 * @param {CheckIn[]} checkIns
 * @param {SensorFrame[]} frames
 * @param {string} sessionId
 * @returns {SensoryProfile}
 */
export function computeSensoryProfile(checkIns, frames, sessionId) {
  // Build distress scores
  const distressScores = checkIns.map(
    (c) => FOCUS_STATE_DISTRESS[c.focusState] ?? 1
  );

  // For each checkIn, gather frames within ±30 seconds
  const WINDOW_MS = 30_000;

  const voiceValues = [];
  const broadbandValues = [];
  const highFreqValues = [];
  const lightValues = [];

  for (const checkIn of checkIns) {
    const t = checkIn.timestamp;
    const nearby = frames.filter(
      (f) => Math.abs(f.timestamp - t) <= WINDOW_MS
    );

    if (nearby.length === 0) {
      // No nearby frames: push NaN placeholders (excluded below)
      voiceValues.push(null);
      broadbandValues.push(null);
      highFreqValues.push(null);
      lightValues.push(null);
    } else {
      const avg = (getter) => {
        const vals = nearby.map(getter).filter((v) => v != null);
        if (vals.length === 0) return null;
        return vals.reduce((a, b) => a + b, 0) / vals.length;
      };

      voiceValues.push(avg((f) => f.voiceBandEnergy));
      broadbandValues.push(avg((f) => f.broadbandLevel));
      highFreqValues.push(avg((f) => f.highFreqContent));
      lightValues.push(avg((f) => f.lightLevel ?? null));
    }
  }

  // Compute Pearson correlation for each channel, filtering out null pairs
  function correlateChannel(channelValues) {
    const xs = [];
    const ys = [];
    for (let i = 0; i < channelValues.length; i++) {
      if (channelValues[i] != null) {
        xs.push(channelValues[i]);
        ys.push(distressScores[i]);
      }
    }
    if (xs.length < 2) return 0;
    return pearsonR(xs, ys);
  }

  const rawVoice = correlateChannel(voiceValues);
  const rawBroadband = correlateChannel(broadbandValues);
  const rawHighFreq = correlateChannel(highFreqValues);

  // Light channel: null if all light values are null
  const hasLight = lightValues.some((v) => v != null);
  const rawLight = hasLight ? correlateChannel(lightValues) : null;

  // Clamp negative correlations to 0
  const clamp = (v) => (v == null ? null : Math.min(1, Math.max(0, v)));

  const channelScores = {
    voice: clamp(rawVoice),
    broadband: clamp(rawBroadband),
    highFreq: clamp(rawHighFreq),
    light: clamp(rawLight),
  };

  // Select top driver
  const channels = [
    { key: 'voice', score: channelScores.voice },
    { key: 'broadband', score: channelScores.broadband },
    { key: 'highFreq', score: channelScores.highFreq },
    { key: 'light', score: channelScores.light },
  ].filter((c) => c.score != null);

  const maxScore = channels.reduce((max, c) => Math.max(max, c.score), 0);
  let topDriver = 'none';
  if (maxScore > 0) {
    topDriver = channels.find((c) => c.score === maxScore)?.key ?? 'none';
  }

  // Confidence based on check-in count
  const count = checkIns.length;
  let confidence;
  if (count < 4) {
    confidence = 'low';
  } else if (count <= 8) {
    confidence = 'medium';
  } else {
    confidence = 'high';
  }

  const recommendation = recommend(topDriver, confidence);

  return {
    sessionId,
    computedAt: Date.now(),
    checkInCount: count,
    topDriver,
    channelScores,
    confidence,
    recommendation,
  };
}
