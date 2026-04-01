import axios from 'axios';

const API = axios.create({
    baseURL: 'http://localhost:5000/api',
});

// Dynamic token - set by AuthContext, NOT from localStorage
// This prevents session bleeding between tabs
let currentToken = null;
let currentUserEmail = null;
let currentSessionType = 'none';

// Function to set token from AuthContext
export const setApiToken = (token, email, role) => {
    currentToken = token;
    currentUserEmail = email;
    currentSessionType = role ? role.toUpperCase() : 'NONE';
    console.log('API Token set:', currentSessionType, email);
};

// Automatically attach JWT token from AuthContext state
API.interceptors.request.use((config) => {
    // Use the token from AuthContext (set per-tab, not shared via localStorage)
    if (currentToken) {
        config.headers.Authorization = `Bearer ${currentToken}`;
        console.log(`API Request - Using ${currentSessionType} token:`, currentUserEmail);
    } else {
        // Fallback to localStorage for backwards compatibility on initial load
        const activeSession = localStorage.getItem('activeSession');
        let tokenToSend = null;
        
        if (activeSession) {
            const data = localStorage.getItem(activeSession);
            if (data) {
                const parsed = JSON.parse(data);
                tokenToSend = parsed?.token;
            }
        }
        
        if (!tokenToSend) {
            const internData = localStorage.getItem('userInfo_intern');
            const supervisorData = localStorage.getItem('userInfo_supervisor');
            if (internData) tokenToSend = JSON.parse(internData)?.token;
            else if (supervisorData) tokenToSend = JSON.parse(supervisorData)?.token;
        }
        
        if (tokenToSend) {
            config.headers.Authorization = `Bearer ${tokenToSend}`;
            console.log('API Request - Using fallback token');
        } else {
            console.log('API Request - No token found');
        }
    }
    
    return config;
});

// Auth
export const register = (data) => API.post('/auth/register', data);
export const login = (data) => API.post('/auth/login', data);
export const changePassword = (data) => API.put('/auth/change-password', data);

// Profile
export const getProfile = () => API.get('/profile/me');
export const updateProfile = (data) => API.put('/profile/me', data);
export const uploadCV = (formData) =>
    API.post('/profile/upload-cv', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    });

export const uploadPhoto = (formData) =>
    API.post('/profile/upload-photo', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    });

// Feedback
export const submitFeedback = (data) => API.post('/feedback', data);
export const getFeedback = () => API.get('/feedback');
export const deleteFeedback = (id) => API.delete(`/feedback/${id}`);

// Connection Requests
export const createConnectionRequest = (data) => API.post('/connections', data);
export const getPendingConnections = () => API.get('/connections/pending');
export const respondToConnection = (id, status, reason = '') => API.put(`/connections/${id}/respond`, { status, reason });
export const getMyConnectionStatus = () => API.get('/connections/my-status');
export const deleteConnectionRequest = () => API.delete('/connections/my-request');
export const updateConnectionRequest = (id, data) => API.put(`/connections/${id}`, data);

// Blogs
export const createBlog = (data) => API.post('/blogs', data);
export const getBlogs = () => API.get('/blogs');
export const getMyBlogs = () => API.get('/blogs?mine=true');
export const getBlog = (id) => API.get(`/blogs/${id}`);
export const updateBlog = (id, data) => API.put(`/blogs/${id}`, data);
export const deleteBlog = (id) => API.delete(`/blogs/${id}`);
export const likeBlog = (id) => API.post(`/blogs/${id}/like`);
export const commentBlog = (id, text) => API.post(`/blogs/${id}/comment`, { text });

// Internships
export const getInternships = () => API.get('/internships');
export const getInternship = (id) => API.get(`/internships/${id}`);
export const createInternship = (data) => API.post('/internships', data);

// Contact
export const submitContactForm = (data) => API.post('/contact', data);

// Assessments
export const saveAssessmentResult = (data) => API.post('/assessments', data);
export const getMyAssessmentHistory = () => API.get('/assessments/my-history');

// Applications
export const applyForInternship = (data) => API.post('/applications', data);
export const getMyApplications = () => API.get('/applications/my-applications');

// Diary Submissions
export const submitDiaryEntry = (data) => API.post('/diary/submit', data);
export const getMySubmissions = () => API.get('/diary/my-submissions');
export const getTodayStatus = () => API.get('/diary/today-status');
export const getPendingSubmissions = () => API.get('/diary/pending');
export const getAllSubmissions = () => API.get('/diary/submissions');
export const respondToSubmission = (id, status, feedback) => API.put(`/diary/${id}/respond`, { status, feedback });
export const getDiaryStats = () => API.get('/diary/stats');

// Leave Requests
export const submitLeaveRequest = (data) => API.post('/leaves/submit', data);
export const getMyLeaveRequests = () => API.get('/leaves/my-requests');
export const getPendingLeaveRequests = () => API.get('/leaves/pending');
export const getAllLeaveRequests = () => API.get('/leaves/all');
export const respondToLeaveRequest = (id, data) => API.put(`/leaves/respond/${id}`, data);
export const getLeaveStats = () => API.get('/leaves/stats');

export default API;
