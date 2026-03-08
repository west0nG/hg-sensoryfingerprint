// Typed localStorage helpers for SensoryFingerprint

const KEYS = {
  SESSION: 'sensorfingerprint_session',
  FRAMES: 'sensorfingerprint_frames',
  CHECKINS: 'sensorfingerprint_checkins',
  PROFILE: 'sensorfingerprint_profile',
  TRACKED: 'sensorfingerprint_tracked',
  HISTORY: 'sensorfingerprint_history',
};

function safeRead(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function safeWrite(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Silently fail (e.g., storage quota exceeded)
  }
}

/** @returns {SessionMeta | null} */
export function getSession() {
  return safeRead(KEYS.SESSION, null);
}

/** @param {SessionMeta} meta */
export function setSession(meta) {
  safeWrite(KEYS.SESSION, meta);
}

/** @returns {SensorFrame[]} */
export function getFrames() {
  return safeRead(KEYS.FRAMES, []);
}

/** @param {SensorFrame[]} frames */
export function flushFrames(frames) {
  safeWrite(KEYS.FRAMES, frames);
}

/** @returns {CheckIn[]} */
export function getCheckIns() {
  return safeRead(KEYS.CHECKINS, []);
}

/** @param {CheckIn} checkIn */
export function appendCheckIn(checkIn) {
  const existing = getCheckIns();
  existing.push(checkIn);
  safeWrite(KEYS.CHECKINS, existing);
}

/** @returns {SensoryProfile | null} */
export function getProfile() {
  return safeRead(KEYS.PROFILE, null);
}

/** @param {SensoryProfile} profile */
export function setProfile(profile) {
  safeWrite(KEYS.PROFILE, profile);
}

/** @returns {Record<string, boolean>} */
export function getTracked() {
  return safeRead(KEYS.TRACKED, {});
}

/**
 * Updates one entry in the tracked map.
 * @param {string} label
 * @param {boolean} value
 */
export function setTracked(label, value) {
  const tracked = getTracked();
  tracked[label] = value;
  safeWrite(KEYS.TRACKED, tracked);
}

/**
 * Appends a completed session to the history array.
 * @param {SessionMeta} meta
 */
export function archiveSession(meta) {
  const history = safeRead(KEYS.HISTORY, []);
  history.push(meta);
  safeWrite(KEYS.HISTORY, history);
}

/**
 * Removes session-specific keys but keeps tracked and history.
 */
export function clearSession() {
  try {
    localStorage.removeItem(KEYS.FRAMES);
    localStorage.removeItem(KEYS.CHECKINS);
    localStorage.removeItem(KEYS.PROFILE);
    localStorage.removeItem(KEYS.SESSION);
  } catch {
    // Silently fail
  }
}
