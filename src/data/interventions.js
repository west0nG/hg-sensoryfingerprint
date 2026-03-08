// Static lookup table keyed by topDriver
// Each entry is an array of { label, rationale, effort } ordered by effort ascending

export const INTERVENTIONS = {
  voice: [
    {
      label: 'Switch to speech-modulated masking earbuds or loop a babble-noise track',
      rationale:
        'Broadband headphones attenuate ambient noise but leave intelligible speech frequencies intact. Speech-modulated masking targets the same frequency range as human voice, making speech sources unintelligible rather than merely quieter.',
      effort: 'immediate',
    },
    {
      label: 'Reposition to face away from the team bay',
      rationale:
        'Reducing direct speech directionality decreases the signal-to-noise ratio of intelligible speech at your ears. Even a 90-degree rotation can reduce perceived speech clarity significantly.',
      effort: '5min',
    },
    {
      label: 'Request a seat nearer a wall or barrier',
      rationale:
        'A single acoustic boundary between you and the primary speech source can attenuate intelligible speech by 6–10 dB, which is roughly equivalent to halving perceived loudness.',
      effort: 'manager',
    },
  ],

  broadband: [
    {
      label: 'Put on over-ear noise-canceling headphones',
      rationale:
        'Active noise cancellation is most effective against low-frequency broadband hum (HVAC, mechanical equipment) — exactly the broadband profile identified as your primary driver.',
      effort: 'immediate',
    },
    {
      label: 'Play white or pink noise at low volume',
      rationale:
        'Broadband masking noise raises the ambient noise floor uniformly, reducing the perceptual contrast of the broadband source and decreasing its disruptive salience.',
      effort: 'immediate',
    },
    {
      label: 'Locate and move away from mechanical noise sources (HVAC vents, server rooms, printers)',
      rationale:
        'Distance provides significant broadband attenuation: doubling distance from a source reduces sound pressure level by approximately 6 dB in free field.',
      effort: '5min',
    },
  ],

  highFreq: [
    {
      label: 'Use foam or silicone ear protection under headphones',
      rationale:
        'High-frequency mechanical content (above 4 kHz: fan whine, fluorescent ballast hum, hard drive seeks) is poorly attenuated by noise-canceling circuitry but is effectively blocked by passive physical isolation.',
      effort: 'immediate',
    },
    {
      label: 'Reposition monitor and desktop equipment to reduce fan noise directionality',
      rationale:
        'Fan and cooling exhaust is directional. Rotating equipment so the exhaust faces away from you or is partially blocked by the monitor housing can reduce perceived high-frequency content.',
      effort: '5min',
    },
    {
      label: 'Request a desk away from server equipment, print stations, or mechanical plant rooms',
      rationale:
        'Sustained high-frequency mechanical noise above 4 kHz is associated with heightened physiological stress response. Separation is the most effective long-term intervention.',
      effort: 'manager',
    },
  ],

  light: [
    {
      label: 'Apply an anti-glare filter to your monitor',
      rationale:
        'Screen glare from ambient light creates rapid luminance changes that compete with foveal attention during reading and writing tasks, increasing visual fatigue.',
      effort: 'immediate',
    },
    {
      label: 'Adjust blind or shade position to reduce direct sunlight on your screen',
      rationale:
        'Direct sunlight creates high-contrast brightness gradients between screen and surroundings, forcing the eye to continuously adapt — a measurable source of visual fatigue in open-plan environments.',
      effort: 'immediate',
    },
    {
      label: 'Add a desk lamp pointed at your work surface (not at the screen)',
      rationale:
        'A desk lamp raises local task illumination, reducing the contrast ratio between screen luminance and surrounding surfaces, which is the primary driver of visual discomfort from ambient light fluctuation.',
      effort: '5min',
    },
  ],

  none: [
    {
      label: 'Continue check-ins — attribution improves as more data is collected',
      rationale:
        'The attribution engine needs at least 4 paired check-ins and varied environmental conditions to identify a reliable correlation. Your current session data is insufficient for confident attribution.',
      effort: 'immediate',
    },
  ],
};
