import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { getPendingConnections, respondToConnection } from '../services/api';

const SupervisorDashboard = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [responding, setResponding] = useState({});
  const [declineReason, setDeclineReason] = useState({});
  const [showDeclineModal, setShowDeclineModal] = useState(null);
  const [showAcceptModal, setShowAcceptModal] = useState(null);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      console.log('Fetching pending connections...');
      const { data } = await getPendingConnections();
      console.log('Received data:', data);
      setRequests(data);
    } catch (error) {
      console.error('Error fetching requests:', error);
      console.error('Error response:', error.response);
      toast.error('Failed to fetch connection requests');
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = (id) => {
    setShowAcceptModal(id);
  };

  const confirmAccept = async (id) => {
    setResponding({ ...responding, [id]: 'accepting' });
    try {
      await respondToConnection(id, 'accepted');
      setRequests(requests.filter(req => req._id !== id));
      toast.success('Connection request accepted successfully!');
      setShowAcceptModal(null);
    } catch (error) {
      toast.error('Failed to accept request');
      console.error('Error accepting request:', error);
    } finally {
      setResponding({ ...responding, [id]: null });
    }
  };

  const cancelAccept = () => {
    setShowAcceptModal(null);
  };

  const handleDecline = (id) => {
    console.log('handleDecline called with id:', id);
    setShowDeclineModal(id);
    setDeclineReason({ ...declineReason, [id]: '' });
  };

  const confirmDecline = async (id) => {
    console.log('confirmDecline called with id:', id);
    console.log('declineReason:', declineReason[id]);
    setResponding({ ...responding, [id]: 'declining' });
    try {
      console.log('Calling respondToConnection...');
      await respondToConnection(id, 'declined', declineReason[id] || '');
      console.log('respondToConnection successful');
      setRequests(requests.filter(req => req._id !== id));
      toast.success('Connection request declined with reason');
      setShowDeclineModal(null);
    } catch (error) {
      console.error('Error declining request:', error);
      toast.error('Failed to decline request');
    } finally {
      setResponding({ ...responding, [id]: null });
    }
  };

  const cancelDecline = () => {
    setShowDeclineModal(null);
    setDeclineReason({});
  };

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="flex bg-gray-50">
      {/* Sidebar */}
      <div className={`${isSidebarOpen ? 'w-64' : 'w-0'} bg-white shadow-lg fixed left-0 top-0 bottom-0 overflow-y-auto z-10 transition-all duration-300 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-6">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-r from-blue-600 to-cyan-600 p-2 rounded-lg">
                <svg className="h-6 w-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path>
                </svg>
              </div>
              <div>
                <h2 className="text-lg font-bold text-gray-800">SKILL NEST</h2>
                <p className="text-xs text-gray-500">Supervisor Portal</p>
              </div>
            </div>
            <button 
              onClick={toggleSidebar}
              className="p-1 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <svg className="h-5 w-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            </button>
          </div>

          <nav className="space-y-2">
            <a href="#" className="flex items-center space-x-3 px-4 py-3 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path>
              </svg>
              <span className="font-medium">Dashboard</span>
            </a>
            <a href="#" className="flex items-center space-x-3 px-4 py-3 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path>
              </svg>
              <span className="font-medium">Diary Feed</span>
            </a>
            <a href="#" className="flex items-center space-x-3 px-4 py-3 bg-gradient-to-r from-blue-600 to-cyan-600 text-white rounded-lg">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path>
              </svg>
              <span className="font-medium">Connection Requests</span>
              <span className="ml-auto bg-white/20 px-2 py-1 rounded-full text-xs font-semibold">{requests.length}</span>
            </a>
            <a href="#" className="flex items-center space-x-3 px-4 py-3 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
              </svg>
              <span className="font-medium">Leave Requests</span>
              <span className="ml-auto bg-gray-200 px-2 py-1 rounded-full text-xs font-semibold text-gray-700">0</span>
            </a>
            <a href="#" className="flex items-center space-x-3 px-4 py-3 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 17v1a3 3 0 003 3h0a3 3 0 003-3v-1m3-10V4a2 2 0 00-2-2H8a2 2 0 00-2 2v3m3 10h6"></path>
              </svg>
              <span className="font-medium">Reports</span>
            </a>
            <a href="#" className="flex items-center space-x-3 px-4 py-3 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
              </svg>
              <span className="font-medium">Settings</span>
            </a>
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className={`flex-1 flex transition-all duration-300 ${isSidebarOpen ? 'ml-64' : 'ml-0'}`}>
        {/* Connection Requests List */}
        <div className="flex-1 p-8">
          <div className="mb-8">
            {/* Hamburger Menu Button */}
            {!isSidebarOpen && (
              <button
                onClick={toggleSidebar}
                className="mb-4 p-2 rounded-lg bg-white shadow-sm hover:shadow-md transition-shadow"
              >
                <svg className="h-6 w-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path>
                </svg>
              </button>
            )}
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Connection Management</h1>
            <p className="text-gray-600">Review and manage pending connection requests from interns</p>
          </div>

          <div className="mb-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Pending Connection Requests</h2>
            
            {requests.length === 0 ? (
              <div className="bg-white rounded-lg shadow-sm p-8 text-center">
                <svg className="h-12 w-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"></path>
                </svg>
                <p className="text-gray-500">No pending connection requests</p>
              </div>
            ) : (
              <div className="space-y-4">
                {requests.map((request) => (
                  <div key={request._id} className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow">
                    <div className="flex items-start space-x-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full flex items-center justify-center">
                        <span className="text-white font-bold text-lg">
                          {request.name ? request.name.charAt(0).toUpperCase() : 'I'}
                        </span>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <div>
                            <h3 className="text-lg font-semibold text-gray-800">{request.name}</h3>
                            <p className="text-sm text-gray-600">{request.department}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm text-gray-500">ID: {request.idNumber}</p>
                            <p className="text-sm text-gray-500">{request.supervisorEmail}</p>
                          </div>
                        </div>
                        <p className="text-gray-700 mb-4">{request.message || 'No message provided'}</p>
                        <div className="flex space-x-3">
                          <button 
                            onClick={() => handleAccept(request._id)}
                            disabled={responding[request._id] === 'accepting'}
                            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {responding[request._id] === 'accepting' ? (
                              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            ) : (
                              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                              </svg>
                            )}
                            <span>Accept Connection</span>
                          </button>
                          <button 
                            onClick={() => handleDecline(request._id)}
                            disabled={responding[request._id] === 'declining'}
                            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {responding[request._id] === 'declining' ? (
                              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            ) : (
                              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                              </svg>
                            )}
                            <span>Decline Request</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Sidebar - Request Summary */}
        <div className="w-80 bg-white shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-6">Request Summary</h3>
          
          <div className="space-y-4 mb-6">
            <div className="bg-blue-50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total New Requests</p>
                  <p className="text-2xl font-bold text-blue-600">{requests.length}</p>
                </div>
                <svg className="h-8 w-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
              </div>
            </div>

            <div className="bg-green-50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Accepted this Month</p>
                  <p className="text-2xl font-bold text-green-600">12</p>
                </div>
                <svg className="h-8 w-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
              </div>
            </div>

            <div className="bg-red-50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Declined</p>
                  <p className="text-2xl font-bold text-red-600">3</p>
                </div>
                <svg className="h-8 w-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-blue-600 to-cyan-600 rounded-lg p-4 text-white">
            <h4 className="font-semibold mb-2">Quick Tip</h4>
            <p className="text-sm opacity-90">
              Review connection requests promptly to help interns get started quickly. Aim to respond within 24-48 hours.
            </p>
          </div>
        </div>
      </div>

      {/* Decline Modal */}
      {showDeclineModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md border border-gray-200 shadow-lg">
            <h3 className="text-lg font-semibold mb-4">Decline Connection Request</h3>
            <p className="text-gray-600 mb-4">
              Please provide a reason for declining this connection request (optional):
            </p>
            <textarea
              value={declineReason[showDeclineModal] || ''}
              onChange={(e) => setDeclineReason({ ...declineReason, [showDeclineModal]: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows="4"
              placeholder="Enter reason for declining..."
            />
            <div className="flex justify-end space-x-3 mt-4">
              <button
                onClick={cancelDecline}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => confirmDecline(showDeclineModal)}
                disabled={responding[showDeclineModal] === 'declining'}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {responding[showDeclineModal] === 'declining' ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  'Decline Request'
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Accept Modal */}
      {showAcceptModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md border border-gray-200 shadow-lg">
            <h3 className="text-lg font-semibold mb-4">Accept Connection Request</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to accept this connection request? This will allow the intern to access their diary and submission features.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={cancelAccept}
                disabled={responding[showAcceptModal] === 'accepting'}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button
                onClick={() => confirmAccept(showAcceptModal)}
                disabled={responding[showAcceptModal] === 'accepting'}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {responding[showAcceptModal] === 'accepting' ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  'Accept Request'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SupervisorDashboard;
