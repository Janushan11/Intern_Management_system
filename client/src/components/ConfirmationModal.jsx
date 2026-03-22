import React from 'react';

const ConfirmationModal = ({ isOpen, onClose, onConfirm, title, message }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full transform transition-all duration-300 scale-100 border border-gray-100">
        {/* Header with creative design */}
        <div className="relative p-8 pb-0">
          <div className="mx-auto w-20 h-20 bg-gradient-to-br from-gray-50 to-gray-100 rounded-full flex items-center justify-center shadow-inner">
            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-md">
              <svg className="w-8 h-8 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="px-8 pb-6 text-center">
          <h3 className="text-xl font-semibold text-gray-900 mb-3 mt-2">{title}</h3>
          <p className="text-gray-600 mb-6 leading-relaxed">{message}</p>
          
          {/* Creative warning section */}
          <div className="bg-amber-50 rounded-lg p-4 mb-6 border border-amber-100">
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 mt-0.5">
                <div className="w-2 h-2 bg-amber-400 rounded-full"></div>
              </div>
              <p className="text-sm text-gray-700 text-left">
                This action <span className="font-medium text-gray-900">cannot be undone</span>. 
                Your request will be permanently removed from the system.
              </p>
            </div>
          </div>

          {/* Creative button layout */}
          <div className="flex space-x-3">
            <button
              onClick={onClose}
              className="flex-1 bg-gray-100 text-gray-700 py-3 px-4 rounded-xl font-medium hover:bg-gray-200 transition-all duration-200 flex items-center justify-center space-x-2"
            >
              <span>Keep Request</span>
            </button>
            <button
              onClick={onConfirm}
              className="flex-1 bg-red-500 text-white py-3 px-4 rounded-xl font-medium hover:bg-red-600 transition-all duration-200 flex items-center justify-center space-x-2 shadow-sm"
            >
              <span>Cancel Request</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;
