import React from 'react';
import ChannelScoreChart from './ChannelScoreChart';
import InterventionList from './InterventionList';

const DRIVER_LABELS = {
  voice: 'Voice / Intelligible Speech',
  broadband: 'Broadband Noise',
  highFreq: 'High-Frequency Mechanical Noise',
  light: 'Ambient Light Fluctuation',
  none: 'No Dominant Driver Found',
};

function formatDuration(startTime, endTime) {
  const start = startTime instanceof Date ? startTime : new Date(startTime);
  const end = endTime ? (endTime instanceof Date ? endTime : new Date(endTime)) : new Date();
  const totalSeconds = Math.max(0, Math.floor((end - start) / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) {
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export default function SessionSummary({
  profile,
  sessionMeta,
  checkInCount,
  onNewSession,
  onToggleTracked,
}) {
  const duration = sessionMeta
    ? formatDuration(sessionMeta.startTime, sessionMeta.endTime)
    : '00:00';

  return (
    <div className="min-h-screen bg-gray-950 pb-24 animate-fade-in">
      {/* Header */}
      <div className="bg-gray-900 border-b border-gray-700 px-6 py-5 sticky top-0 z-40">
        <p className="text-2xl font-bold text-white">Session Complete</p>
        <div className="flex gap-6 mt-2">
          <div className="text-sm text-gray-400">
            Duration: <span className="text-white font-medium">{duration}</span>
          </div>
          <div className="text-sm text-gray-400">
            Check-ins:{' '}
            <span className="text-white font-medium">
              {checkInCount} check-in{checkInCount !== 1 ? 's' : ''}
            </span>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="max-w-2xl mx-auto px-6 py-8 space-y-6">
        {profile == null ? (
          <p className="text-center text-gray-400 py-12">Computing your report...</p>
        ) : (
          <>
            {/* Top driver highlight */}
            <div className="bg-blue-900/30 border border-blue-700/50 rounded-xl p-6">
              <p className="text-xs text-blue-400 uppercase tracking-wide">
                YOUR SENSORY FINGERPRINT
              </p>
              <p className="text-3xl font-bold text-white mt-1">
                {DRIVER_LABELS[profile.topDriver] ?? DRIVER_LABELS.none}
              </p>
              <p className="text-sm text-gray-400 mt-2">
                {profile.confidence === 'high'
                  ? 'High confidence'
                  : profile.confidence === 'medium'
                  ? 'Medium confidence'
                  : 'Low confidence'}
              </p>
            </div>

            {/* Channel score chart */}
            <div className="bg-gray-900 rounded-xl p-6">
              <ChannelScoreChart
                channelScores={profile.channelScores}
                topDriver={profile.topDriver}
              />
            </div>

            {/* Recommended actions */}
            <div>
              <p className="text-lg font-semibold text-white mb-4">Recommended Actions</p>
              <InterventionList
                interventions={profile.recommendation.interventions}
                onToggleTracked={onToggleTracked}
              />
            </div>
          </>
        )}
      </div>

      {/* Fixed bottom bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-gray-950 border-t border-gray-700 p-4 text-center">
        <button
          onClick={onNewSession}
          className="px-8 py-3 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-semibold text-lg transition-colors"
        >
          Start New Session
        </button>
      </div>
    </div>
  );
}
