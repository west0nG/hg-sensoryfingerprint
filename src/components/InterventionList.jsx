import React from 'react';

const effortStyles = {
  immediate: 'bg-green-900 text-green-300',
  '5min': 'bg-yellow-900 text-yellow-300',
  manager: 'bg-orange-900 text-orange-300',
};

export default function InterventionList({ interventions, onToggleTracked }) {
  return (
    <div>
      {interventions.map((intervention) => (
        <div key={intervention.label} className="bg-gray-800 rounded-lg p-4 mb-3 transition-colors duration-150 border border-transparent hover:border-gray-600 hover:bg-gray-700/50">
          <div className="flex justify-between items-start">
            <span className="text-sm font-medium text-white flex-1">{intervention.label}</span>
            <span
              className={`text-xs px-2 py-0.5 rounded-full ml-2 ${
                effortStyles[intervention.effort] || 'bg-gray-700 text-gray-300'
              }`}
            >
              {intervention.effort}
            </span>
          </div>
          <p className="text-xs text-gray-400 mt-2 leading-relaxed">{intervention.rationale}</p>
          <div className="flex items-center gap-2 mt-3">
            <input
              type="checkbox"
              checked={intervention.tracked}
              onChange={() => onToggleTracked(intervention.label)}
              className="accent-green-500"
            />
            <span className="text-xs text-gray-400">Tried this</span>
          </div>
        </div>
      ))}
    </div>
  );
}
