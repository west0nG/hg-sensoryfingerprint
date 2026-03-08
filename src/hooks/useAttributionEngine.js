import { useState, useEffect, useCallback } from 'react';
import { computeSensoryProfile } from '../services/attributionEngine.js';
import { getProfile, setProfile } from '../services/storage.js';

/**
 * React state wrapper around the attribution computation service.
 *
 * @returns {{ compute: (checkIns: CheckIn[], frameBuffer: SensorFrame[], sessionId: string) => SensoryProfile, profile: SensoryProfile|null }}
 */
export function useAttributionEngine() {
  const [profile, setProfileState] = useState(null);

  useEffect(() => {
    const stored = getProfile();
    if (stored) {
      setProfileState(stored);
    }
  }, []);

  const compute = useCallback((checkIns, frameBuffer, sessionId) => {
    const result = computeSensoryProfile(checkIns, frameBuffer, sessionId);
    setProfile(result);
    setProfileState(result);
    return result;
  }, []);

  return { compute, profile };
}
