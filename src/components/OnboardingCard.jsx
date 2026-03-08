import React from 'react';

export default function OnboardingCard({ onStart, permissionError }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950 animate-fade-in">
      <div className="bg-gray-900 rounded-2xl p-10 max-w-lg w-full mx-4 shadow-xl text-center">
        <h1 className="text-3xl font-bold text-white mb-2">SensoryFingerprint</h1>
        <p className="text-lg text-gray-400 mb-6">Find your focus culprit.</p>
        <p className="text-sm text-gray-300 leading-relaxed mb-8">
          This app listens to your ambient environment and pairs it with how you're feeling.
          <br />
          After a few check-ins, it tells you which input is hurting your focus today.
          <br />
          All data stays in your browser — nothing is sent anywhere.
        </p>
        {permissionError === null ? (
          <button
            onClick={onStart}
            className="px-8 py-3 rounded-full bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white font-semibold text-lg transition-colors duration-150 shadow-lg hover:shadow-blue-500/25"
          >
            Start Monitoring
          </button>
        ) : (
          <div className="bg-red-900/50 border border-red-700 rounded-lg p-4 text-red-300 text-sm">
            Microphone access is required. Please allow microphone access in your browser settings
            and refresh the page.
          </div>
        )}
      </div>
    </div>
  );
}
