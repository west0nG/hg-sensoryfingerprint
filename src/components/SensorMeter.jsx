import React from 'react';

export default function SensorMeter({ label, value, available = true }) {
  const getBarColor = (v) => {
    if (v < 0.4) return 'bg-green-500';
    if (v <= 0.7) return 'bg-yellow-400';
    return 'bg-red-500';
  };

  return (
    <div className="flex flex-col gap-1">
      <div className="text-sm text-gray-400 flex justify-between">
        <span>{label}</span>
        {available && <span>{Math.round(value * 100)}%</span>}
      </div>
      {available ? (
        <div className="h-3 rounded-full bg-gray-800 w-full">
          <div
            className={`h-full rounded-full transition-all duration-300 ${getBarColor(value)}`}
            style={{ width: `${value * 100}%` }}
          />
        </div>
      ) : (
        <p className="text-xs text-gray-500 italic">Unavailable (sensor not supported)</p>
      )}
    </div>
  );
}
