import React from 'react';
import { createPortal } from 'react-dom';

export default function EndSessionModal({ onConfirm, onCancel }) {
  return createPortal(
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
      <div className="bg-gray-800 rounded-xl p-8 max-w-sm w-full mx-4 shadow-2xl">
        <h2 className="text-xl font-semibold text-white mb-3">End this session?</h2>
        <p className="text-gray-400 text-sm mb-6">
          Your attribution report will be finalized.
        </p>
        <div className="flex gap-3 justify-end">
          <button
            onClick={onCancel}
            className="px-4 py-2 rounded-lg bg-gray-700 hover:bg-gray-600 text-white text-sm"
          >
            Keep Going
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
