import React from 'react';

const CHANNELS = [
  { key: 'voice', label: 'Voice' },
  { key: 'broadband', label: 'Broadband' },
  { key: 'highFreq', label: 'High-Freq' },
  { key: 'light', label: 'Light' },
];

export default function ChannelScoreChart({ channelScores, topDriver }) {
  const rows = CHANNELS.filter(
    (ch) => !(ch.key === 'light' && channelScores.light === null)
  );

  return (
    <div>
      <p className="text-sm font-medium text-gray-300 mb-3">Attribution Scores</p>
      <div className="flex flex-col gap-2">
        {rows.map(({ key, label }) => {
          const score = channelScores[key] ?? 0;
          const isTop = key === topDriver;
          return (
            <div key={key} className="flex items-center gap-2">
              <span className="w-24 text-xs text-gray-400">{label}</span>
              <div className="flex-1 h-2 bg-gray-800 rounded-full">
                <div
                  className={`h-full rounded-full transition-all duration-500 ease-out ${isTop ? 'bg-blue-500' : 'bg-gray-500'}`}
                  style={{ width: `${Math.abs(score) * 100}%` }}
                />
              </div>
              <span className="w-10 text-right text-xs text-gray-400">
                {score.toFixed(2)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
