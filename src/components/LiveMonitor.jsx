import React from 'react';
import SensorMeter from './SensorMeter';

export default function LiveMonitor({ frame, lightAvailable }) {
  return (
    <div className="bg-gray-900 rounded-xl p-6">
      <div className="flex items-center justify-between mb-6">
        <p className="text-base font-semibold text-white">Live Sensor Monitor</p>
        <span className="inline-flex items-center gap-1.5 text-xs text-green-400">
          <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse inline-block" />
          Live
        </span>
      </div>
      {frame == null ? (
        <p className="text-sm text-gray-500 text-center py-4">Starting sensors...</p>
      ) : (
        <div className="grid grid-cols-2 gap-6">
          <SensorMeter label="Voice" value={frame.voiceBandEnergy ?? 0} available={true} />
          <SensorMeter label="Broadband" value={frame.broadbandLevel ?? 0} available={true} />
          <SensorMeter label="High-Freq" value={frame.highFreqContent ?? 0} available={true} />
          <SensorMeter
            label="Light"
            value={frame.lightLux != null ? Math.min(frame.lightLux / 2000, 1) : 0}
            available={lightAvailable}
          />
        </div>
      )}
    </div>
  );
}
