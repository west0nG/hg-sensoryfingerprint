import { useState, useRef, useCallback } from 'react';
import { extractBands, createRollingSmoothing } from '../services/sensorCapture.js';
import { flushFrames } from '../services/storage.js';

const MAX_FRAME_BUFFER = 7200;
const RAF_THROTTLE_MS = 2000;
const FLUSH_INTERVAL_MS = 60000;
const SMOOTHER_WINDOW = 5;

/**
 * Manages MediaStream lifecycle and emits SensorFrame objects.
 *
 * @param {{ onLightUpdate?: () => { lux: number|null, lightDelta: number|null } }} [options]
 * @returns {{ start: () => Promise<{success: boolean, error?: string}>, stop: () => void, latestFrame: SensorFrame|null }}
 */
export function useSensorCapture({ onLightUpdate } = {}) {
  const [latestFrame, setLatestFrame] = useState(null);

  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const streamRef = useRef(null);
  const frameBufferRef = useRef([]);
  const rafIdRef = useRef(null);
  const flushIntervalRef = useRef(null);
  const smoothersRef = useRef(null);
  const lastEmitRef = useRef(0);

  const stop = useCallback(() => {
    if (rafIdRef.current != null) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }

    if (flushIntervalRef.current != null) {
      clearInterval(flushIntervalRef.current);
      flushIntervalRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }

    analyserRef.current = null;
    smoothersRef.current = null;
  }, []);

  const start = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const audioContext = new AudioContext();
      audioContextRef.current = audioContext;

      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 2048;
      analyserRef.current = analyser;

      const source = audioContext.createMediaStreamSource(stream);
      source.connect(analyser);

      // Create 3 rolling smoothers (one per audio channel)
      smoothersRef.current = [
        createRollingSmoothing(SMOOTHER_WINDOW),
        createRollingSmoothing(SMOOTHER_WINDOW),
        createRollingSmoothing(SMOOTHER_WINDOW),
      ];

      // Flush frames to storage every minute
      flushIntervalRef.current = setInterval(() => {
        flushFrames(frameBufferRef.current);
      }, FLUSH_INTERVAL_MS);

      // rAF loop throttled to ~2s intervals
      function tick() {
        rafIdRef.current = requestAnimationFrame(tick);

        const now = Date.now();
        if (now - lastEmitRef.current < RAF_THROTTLE_MS) return;
        lastEmitRef.current = now;

        if (!analyserRef.current || !audioContextRef.current) return;

        const bands = extractBands(analyserRef.current, audioContextRef.current.sampleRate);
        const [voiceSmoother, broadbandSmoother, highFreqSmoother] = smoothersRef.current;

        voiceSmoother.push(bands.voiceBandEnergy);
        broadbandSmoother.push(bands.broadbandLevel);
        highFreqSmoother.push(bands.highFreqContent);

        let lightLux = null;
        let lightDelta = null;
        if (onLightUpdate) {
          const lightData = onLightUpdate();
          lightLux = lightData.lux ?? null;
          lightDelta = lightData.lightDelta ?? null;
        }

        const frame = {
          timestamp: now,
          voiceBandEnergy: voiceSmoother.mean(),
          broadbandLevel: broadbandSmoother.mean(),
          highFreqContent: highFreqSmoother.mean(),
          lightLux,
          lightDelta,
        };

        setLatestFrame(frame);

        frameBufferRef.current.push(frame);
        if (frameBufferRef.current.length > MAX_FRAME_BUFFER) {
          frameBufferRef.current.splice(0, frameBufferRef.current.length - MAX_FRAME_BUFFER);
        }
      }

      rafIdRef.current = requestAnimationFrame(tick);

      return { success: true };
    } catch {
      return { success: false, error: 'Permission denied' };
    }
  }, [onLightUpdate]);

  return { start, stop, latestFrame };
}
