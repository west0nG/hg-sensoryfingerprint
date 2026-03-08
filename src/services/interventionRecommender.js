// Pure function: maps (topDriver, confidence) → Recommendation

import { INTERVENTIONS } from '../data/interventions.js';
import { getTracked } from './storage.js';

/**
 * Returns an intervention recommendation based on the top sensory driver and confidence level.
 *
 * @param {string} topDriver - One of: 'voice', 'broadband', 'highFreq', 'light', 'none'
 * @param {'low' | 'medium' | 'high'} confidence
 * @returns {{ topDriver: string, interventions: Array<{ label: string, rationale: string, effort: string, tracked: boolean }> }}
 */
export function recommend(topDriver, confidence) {
  if (confidence === 'low') {
    const interventions = (INTERVENTIONS['none'] || []).map((i) => ({
      ...i,
      tracked: false,
    }));
    return { topDriver: 'none', interventions };
  }

  const entries = INTERVENTIONS[topDriver] || INTERVENTIONS['none'];
  const tracked = getTracked();

  const interventions = entries.map((i) => ({
    ...i,
    tracked: tracked[i.label] || false,
  }));

  return { topDriver, interventions };
}
