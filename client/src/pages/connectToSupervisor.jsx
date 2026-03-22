import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaUser, FaIdCard, FaBuilding, FaEnvelope, FaPaperPlane } from 'react-icons/fa';
import { FiSend, FiCheckCircle, FiUnlock, FiMessageSquare } from 'react-icons/fi';

// Move InputField outside main component to prevent re-renders
const InputField = ({ icon: Icon, label, name, placeholder, value, onChange, onFocus, onBlur, focusedField, type = 'text', required = true, error }) => (
  <div>
    <label className="block text-sm font-medium text-gray-700 mb-2">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    <div className="relative">
      <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
        <Icon className="w-5 h-5 text-gray-400" />
      </div>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        onFocus={() => onFocus(name)}
        onBlur={onBlur}
        placeholder={placeholder}
        className={`w-full pl-10 pr-4 py-3 border rounded-lg text-gray-900 placeholder-gray-500 outline-none transition-all duration-200 bg-gray-50 ${
          focusedField === name 
            ? 'border-blue-500 ring-1 ring-blue-500 bg-white' 
            : error && error.trim() !== ''
              ? 'border-red-500'
              : 'border-gray-300 hover:border-gray-400'
        }`}
        required={required}
      />
    </div>
    {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
  </div>
);

const ConnectToSupervisor = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    idNumber: '',
    department: '',
    supervisorEmail: '',
    message: ''
  });
  const [focusedField, setFocusedField] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    // Check if we're in edit mode and pre-fill form data
    const editMode = localStorage.getItem('editMode');
    const storedData = localStorage.getItem('supervisorRequest');
    
    if (editMode === 'true' && storedData) {
      const requestData = JSON.parse(storedData);
      setFormData({
        name: requestData.name || '',
        idNumber: requestData.idNumber || '',
        department: requestData.department || '',
        supervisorEmail: requestData.supervisorEmail || '',
        message: requestData.message || ''
      });
      // Clear edit mode after loading data
      localStorage.removeItem('editMode');
    }
  }, []);

  const validateField = (name, value) => {
    let error = '';
    
    switch (name) {
      case 'name':
        if (!value.trim()) {
          error = 'Name is required';
        } else if (!/^[A-Za-z\s]+$/.test(value)) {
          error = 'Only letters and spaces are allowed';
        } else if (value.length > 50) {
          error = 'Name must be 50 characters or less';
        }
        break;
        
      case 'idNumber':
        if (!value.trim()) {
          error = 'ID Number is required';
        } else if (!/^[A-Za-z0-9-]+$/.test(value)) {
          error = 'Only letters, numbers, and hyphens are allowed';
        } else if (value.length > 15) {
          error = 'ID Number must be 15 characters or less';
        }
        break;
        
      case 'department':
        if (!value.trim()) {
          error = 'Department is required';
        } else if (!/^[A-Za-z\s&]+$/.test(value)) {
          error = 'Only letters, spaces, and & are allowed';
        } else if (value.length > 20) {
          error = 'Department must be 20 characters or less';
        }
        break;
        
      case 'supervisorEmail':
        if (!value.trim()) {
          error = 'Supervisor Email is required';
        } else if (!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(value)) {
          error = 'Please enter a valid email address (e.g., user@university.edu)';
        } else if (value.length > 50) {
          error = 'Email must be 50 characters or less';
        }
        break;
        
      default:
        break;
    }
    
    return error;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Apply specific formatting for name field (capitalize first letter of each word)
    let formattedValue = value;
    if (name === 'name') {
      // Only allow letters and spaces (both capital and simple), max 50 chars
      formattedValue = value.replace(/[^A-Za-z\s]/g, '').slice(0, 50);
    } else if (name === 'idNumber') {
      // Only allow letters, numbers, and hyphens, max 15 chars
      formattedValue = value.replace(/[^A-Za-z0-9-]/g, '').toUpperCase().slice(0, 15);
    } else if (name === 'department') {
      // Only allow letters, spaces, and &, max 20 chars
      formattedValue = value.replace(/[^A-Za-z\s&]/g, '').slice(0, 20);
    } else if (name === 'supervisorEmail') {
      // Only allow simple letters, numbers, and email symbols, convert to lowercase, max 50 chars
      formattedValue = value.replace(/[^a-z0-9._%+-@.]/g, '').toLowerCase().slice(0, 50);
    } else if (name === 'message') {
      // Allow all characters, max 150 chars
      formattedValue = value.slice(0, 150);
    }
    
    setFormData(prev => ({ ...prev, [name]: formattedValue }));
    
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    const error = validateField(name, value);
    setErrors(prev => ({ ...prev, [name]: error }));
    setFocusedField('');
  };

  const handleFocus = (fieldName) => {
    setFocusedField(fieldName);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Validate all fields
    const newErrors = {};
    Object.keys(formData).forEach(key => {
      if (key !== 'message') { // Message is optional
        const error = validateField(key, formData[key]);
        if (error) {
          newErrors[key] = error;
        }
      }
    });
    
    setErrors(newErrors);
    
    // If no errors, submit form
    if (Object.keys(newErrors).length === 0) {
      console.log('Form submitted:', formData);
      
      // Store form data in localStorage (simulating backend)
      const requestData = {
        ...formData,
        dateSent: new Date().toLocaleString(),
        status: 'Pending Approval'
      };
      localStorage.setItem('supervisorRequest', JSON.stringify(requestData));
      
      // Navigate to waiting page
      navigate('/wait-supervisor-approval');
    } else {
      console.log('Form has errors:', newErrors);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <FaUser className="w-10 h-10 text-blue-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Initialize Your Daily Diary</h1>
          <p className="text-gray-600">Enter your details and send a connection request to your supervisor</p>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center justify-center mb-8">
          <div className="flex items-center">
            <div className="flex flex-col items-center">
              <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-semibold">
                <FiSend className="w-5 h-5" />
              </div>
              <span className="text-xs text-blue-600 font-medium mt-2">Send Email</span>
            </div>
            <div className="w-16 h-0.5 bg-gray-300 mx-2"></div>
            <div className="flex flex-col items-center">
              <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center text-gray-500 font-semibold">
                <FiCheckCircle className="w-5 h-5" />
              </div>
              <span className="text-xs text-gray-500 mt-2">Supervisor Approval</span>
            </div>
            <div className="w-16 h-0.5 bg-gray-300 mx-2"></div>
            <div className="flex flex-col items-center">
              <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center text-gray-500 font-semibold">
                <FiUnlock className="w-5 h-5" />
              </div>
              <span className="text-xs text-gray-500 mt-2">Unlock Diary</span>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="bg-white rounded-xl shadow-lg p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <InputField
              icon={FaUser}
              label="Name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              onFocus={handleFocus}
              onBlur={handleBlur}
              focusedField={focusedField}
              error={errors.name}
              placeholder="John Doe"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <InputField
                icon={FaIdCard}
                label="ID Number"
                name="idNumber"
                value={formData.idNumber}
                onChange={handleChange}
                onFocus={handleFocus}
                onBlur={handleBlur}
                focusedField={focusedField}
                error={errors.idNumber}
                placeholder="2023-CS-001"
              />
              <InputField
                icon={FaBuilding}
                label="Department"
                name="department"
                value={formData.department}
                onChange={handleChange}
                onFocus={handleFocus}
                onBlur={handleBlur}
                focusedField={focusedField}
                error={errors.department}
                placeholder="Computer Science"
              />
            </div>

            <InputField
              icon={FaEnvelope}
              label="Supervisor Email"
              name="supervisorEmail"
              value={formData.supervisorEmail}
              onChange={handleChange}
              onFocus={handleFocus}
              onBlur={handleBlur}
              focusedField={focusedField}
              error={errors.supervisorEmail}
              type="email"
              placeholder="supervisor@university.edu"
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Message (optional)
              </label>
              <div className="relative">
                <div className="absolute left-3 top-3">
                  <FiMessageSquare className="w-5 h-5 text-gray-400" />
                </div>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  onFocus={() => handleFocus('message')}
                  onBlur={handleBlur}
                  placeholder="Add a message to your supervisor..."
                  rows={4}
                  className={`w-full pl-10 pr-4 py-3 border rounded-lg text-gray-900 placeholder-gray-500 outline-none transition-all duration-200 bg-gray-50 resize-none ${
                    focusedField === 'message' 
                      ? 'border-blue-500 ring-1 ring-blue-500 bg-white' 
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white font-semibold py-3 px-6 rounded-lg hover:from-green-600 hover:to-green-700 transform hover:scale-[1.02] transition-all duration-200 flex items-center justify-center gap-2 shadow-md"
            >
              <FaPaperPlane className="w-5 h-5" />
              Send Connection Request
            </button>
          </form>
        </div>

        {/* What Happens Next Section */}
        <div className="mt-12">
          <h2 className="text-2xl font-bold text-gray-800 text-center mb-8">What Happens Next?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FiSend className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Send Email</h3>
              <p className="text-gray-600 text-sm">Your supervisor will receive an email with your connection request and details</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FiCheckCircle className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Approval</h3>
              <p className="text-gray-600 text-sm">Once your supervisor approves the request, you'll receive a confirmation email</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <FiUnlock className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">Get Started</h3>
              <p className="text-gray-600 text-sm">Your Daily Diary dashboard will be unlocked and ready to use</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConnectToSupervisor;