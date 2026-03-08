import React, { useState, useEffect } from 'react';

function formatElapsed(ms) {
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad = (n) => String(n).padStart(2, '0');

  if (ms >= 3600000) {
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }
  return `${pad(minutes)}:${pad(seconds)}`;
}

export default function SessionControls({ startTime, status, onPause, onResume, onEndSession }) {
  const [elapsed, setElapsed] = useState(Date.now() - startTime);

  useEffect(() => {
    const interval = setInterval(() => {
      setElapsed(Date.now() - startTime);
    }, 1000);
    return () => clearInterval(interval);
  }, [startTime]);

  return (
    <div className="flex items-center justify-between px-6 py-3 bg-gray-900 border-b border-gray-700 sticky top-0 z-40">
      <div>
        <p className="text-xs text-gray-400">Session</p>
        <p className="text-2xl font-mono text-white">{formatElapsed(elapsed)}</p>
      </div>
      <div className="flex gap-3">
        {status === 'active' ? (
          <button
            onClick={onPause}
            className="px-4 py-2 rounded-lg bg-gray-700 hover:bg-gray-600 active:bg-gray-500 text-sm text-white transition-colors duration-150"
          >
            Pause
          </button>
        ) : (
          <button
            onClick={onResume}
            className="px-4 py-2 rounded-lg bg-gray-700 hover:bg-gray-600 active:bg-gray-500 text-sm text-white transition-colors duration-150"
          >
            Resume
          </button>
        )}
        <button
          onClick={onEndSession}
          className="px-4 py-2 rounded-lg bg-red-900 hover:bg-red-800 active:bg-red-700 text-sm text-white transition-colors duration-150"
        >
          End Session
        </button>
      </div>
    </div>
  );
}
