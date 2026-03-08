import React from 'react';

const FOCUS_STATES = [
  { key: 'focused', label: 'Focused', hoverClass: 'hover:bg-green-900/50 hover:border-green-700' },
  { key: 'distracted', label: 'Distracted', hoverClass: 'hover:bg-yellow-900/40 hover:border-yellow-700' },
  { key: 'struggling', label: 'Struggling', hoverClass: 'hover:bg-red-900/40 hover:border-red-700' },
];

export default function CheckInStrip({ onCheckIn, isPulsing, lastCheckedIn }) {
  return (
    <div
      className={`fixed bottom-0 left-0 right-0 bg-gray-900/95 backdrop-blur-sm border-t border-gray-700 px-6 py-4 z-50${
        isPulsing ? ' animate-pulse-strip' : ''
      }`}
    >
      <div className="flex items-center justify-center gap-3 max-w-lg mx-auto">
        <span className="text-sm text-gray-400 shrink-0">How's your focus?</span>
        {FOCUS_STATES.map(({ key, label, hoverClass }) => {
          const isActive = lastCheckedIn === key;
          return (
            <button
              key={key}
              onClick={() => onCheckIn(key)}
              className={`px-5 py-2 rounded-full text-sm font-medium border-2 transition-all duration-150 ${
                isActive
                  ? 'border-green-500 flash-confirm bg-gray-700 text-white'
                  : `border-gray-600 bg-gray-800 text-gray-200 ${hoverClass} active:scale-95`
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
