import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import ConfirmationModal from '../components/ConfirmationModal';

const IntWaiteSupAccept = () => {
  const [requestData, setRequestData] = useState(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Get request data from localStorage
    const storedData = localStorage.getItem('supervisorRequest');
    if (storedData) {
      setRequestData(JSON.parse(storedData));
    }
  }, []);

  const handleEditRequest = () => {
    // Store edit flag and current data in localStorage
    localStorage.setItem('editMode', 'true');
    navigate('/connect-supervisor');
  };

  const handleCancelRequest = () => {
    // Show custom confirmation modal
    setShowConfirmModal(true);
  };

  const confirmCancel = () => {
    // Remove the request data from localStorage
    localStorage.removeItem('supervisorRequest');
    localStorage.removeItem('editMode');
    // Navigate back to the form without data
    navigate('/connect-supervisor');
  };

  const cancelCancel = () => {
    // Close modal without doing anything
    setShowConfirmModal(false);
  };

  if (!requestData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <div className="text-center">
          <p className="text-gray-500">No request data found.</p>
        </div>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-lg p-8 max-w-2xl w-full">
        {/* Header with Icon */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-10 h-10 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Request Sent & Pending</h1>
          <p className="text-gray-600 text-sm">Your connection request has been sent to {requestData.supervisorEmail}. Please wait for their confirmation.</p>
        </div>

        {/* Progress Tracker */}
        <div className="mb-8">
          <div className="flex items-center justify-between relative">
            {/* Progress Line */}
            <div className="absolute left-0 right-0 top-5 h-0.5 bg-gray-200"></div>
            <div className="absolute left-0 top-5 h-0.5 bg-green-500" style={{ width: '66.67%' }}></div>
            
            {/* Step 1: Send Request */}
            <div className="relative z-10 flex flex-col items-center">
              <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center mb-2">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <span className="text-xs font-medium text-gray-900">Send Request</span>
            </div>

            {/* Step 2: Supervisor Approval */}
            <div className="relative z-10 flex flex-col items-center">
              <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center mb-2">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <span className="text-xs font-medium text-gray-900">Supervisor Approval</span>
            </div>

            {/* Step 3: Unlock Diary */}
            <div className="relative z-10 flex flex-col items-center">
              <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center mb-2">
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <span className="text-xs font-medium text-gray-400">Unlock Diary</span>
            </div>
          </div>
        </div>

        {/* Request Details */}
        <div className="bg-gray-50 rounded-lg p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Request Details</h2>
          
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Sent To:</span>
              <span className="text-sm font-medium text-gray-900">{requestData.supervisorEmail}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Name (Intern):</span>
              <span className="text-sm font-medium text-gray-900">{requestData.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">ID Number:</span>
              <span className="text-sm font-medium text-gray-900">{requestData.idNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Department:</span>
              <span className="text-sm font-medium text-gray-900">{requestData.department}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Date Sent:</span>
              <span className="text-sm font-medium text-gray-900">{requestData.dateSent}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Status:</span>
              <span className="text-sm font-medium text-orange-600">{requestData.status}</span>
            </div>
          </div>

          <div className="flex gap-3 mt-6">
            <button 
              onClick={handleEditRequest}
              className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              Edit Request
            </button>
            <button 
              onClick={handleCancelRequest}
              className="flex-1 bg-gray-200 text-gray-700 py-2 px-4 rounded-lg font-medium hover:bg-gray-300 transition-colors"
            >
              Cancel Request
            </button>
          </div>
        </div>

        {/* Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-blue-50 rounded-lg p-4 text-center">
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
              <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="text-sm font-semibold text-gray-900 mb-1">Email Notification</h3>
            <p className="text-xs text-gray-600">You'll be notified via email when supervisor responds</p>
          </div>

          <div className="bg-amber-50 rounded-lg p-4 text-center">
            <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-2">
              <svg className="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-sm font-semibold text-gray-900 mb-1">Need Help?</h3>
            <p className="text-xs text-gray-600">Contact IT support for assistance</p>
          </div>

          <div className="bg-purple-50 rounded-lg p-4 text-center">
            <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-2">
              <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
              </svg>
            </div>
            <h3 className="text-sm font-semibold text-gray-900 mb-1">Stay Prepared</h3>
            <p className="text-xs text-gray-600">Have your information ready for access</p>
          </div>
        </div>
      </div>
      
      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={showConfirmModal}
        onClose={cancelCancel}
        onConfirm={confirmCancel}
        title="Cancel Request"
        message="Are you sure you want to cancel this request?"
      />
    </div>
  );
};

export default IntWaiteSupAccept;