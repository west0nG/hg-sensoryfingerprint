import React, { useState, useEffect } from 'react';
import ChannelScoreChart from './ChannelScoreChart';
import InterventionList from './InterventionList';

const DRIVER_LABELS = {
  voice: 'Voice / Intelligible Speech',
  broadband: 'Broadband Noise',
  highFreq: 'High-Frequency Mechanical Noise',
  light: 'Ambient Light Fluctuation',
  none: 'No Dominant Driver Found',
};

export default function AttributionReport({ profile, onToggleTracked }) {
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    if (profile != null) {
      setIsExpanded(true);
    }
  }, [profile]);

  return (
    <div className="bg-gray-900 rounded-xl overflow-hidden">
      {/* Header */}
      <div
        className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-800/50 transition-colors duration-150 rounded-t-xl"
        onClick={() => setIsExpanded((prev) => !prev)}
      >
        <div className="flex items-center gap-2">
          <span className="text-base font-semibold text-white">Attribution Report</span>
          {profile?.checkInCount > 0 && (
            <span className="text-xs bg-blue-900 text-blue-300 px-2 py-0.5 rounded-full">
              {profile.checkInCount} check-in{profile.checkInCount !== 1 ? 's' : ''}
            </span>
          )}
        </div>
        <span className={`text-gray-400 text-xs transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}>▼</span>
      </div>

      {/* Body */}
      {isExpanded && (
        <div className="p-4 pt-0 border-t border-gray-700">
          {profile == null ? (
            <p className="text-sm text-gray-400 py-4 text-center">
              Report available after your first check-in.
            </p>
          ) : profile.confidence === 'low' ? (
            <>
              <div className="bg-yellow-900/30 border border-yellow-700/50 rounded-lg p-3 mb-4">
                <p className="text-sm text-yellow-300">
                  Keep going — your report gets more accurate with each check-in.
                </p>
                <p className="text-xs text-yellow-400 mt-1">
                  {profile.checkInCount} check-in{profile.checkInCount !== 1 ? 's' : ''} recorded.
                  Need at least 4 for medium confidence.
                </p>
              </div>
              <ChannelScoreChart
                channelScores={profile.channelScores}
                topDriver={profile.topDriver}
              />
            </>
          ) : (
            <>
              {/* Top driver highlight */}
              <div className="bg-blue-900/30 border border-blue-700/50 rounded-xl p-4 mb-4">
                <p className="text-xs text-blue-400 uppercase tracking-wide">
                  YOUR TOP FOCUS DISRUPTOR TODAY
                </p>
                <p className="text-2xl font-bold text-white mt-1">
                  {DRIVER_LABELS[profile.topDriver] ?? DRIVER_LABELS.none}
                </p>
                <span
                  className={`inline-block text-xs mt-2 px-2 py-0.5 rounded-full ${
                    profile.confidence === 'high'
                      ? 'bg-green-900 text-green-300'
                      : 'bg-yellow-900 text-yellow-300'
                  }`}
                >
                  {profile.confidence === 'high' ? 'High confidence' : 'Medium confidence'}
                </span>
              </div>

              <ChannelScoreChart
                channelScores={profile.channelScores}
                topDriver={profile.topDriver}
              />

              <div className="border-t border-gray-700 my-4" />

              <p className="text-sm font-medium text-gray-300 mb-3">Recommended Actions</p>
              <InterventionList
                interventions={profile.recommendation.interventions}
                onToggleTracked={onToggleTracked}
              />
            </>
          )}
        </div>
      )}
    </div>
  );
}
