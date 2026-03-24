import axios from 'axios';

const API = axios.create({
    baseURL: 'http://localhost:5000/api',
});

// Automatically attach JWT token from localStorage to every request
API.interceptors.request.use((config) => {
    // Prioritize userInfo (current AuthContext)
    const userInfo = localStorage.getItem('userInfo');
    const user = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    
    let tokenToSend = null;
    
    if (userInfo) {
        const parsed = JSON.parse(userInfo);
        tokenToSend = parsed?.token;
        console.log('API Request - Using userInfo token for user:', parsed?.email);
    } else if (user) {
        const userData = JSON.parse(user);
        tokenToSend = userData.token;
        console.log('API Request - Using legacy user token for user:', userData?.email);
    } else if (token) {
        tokenToSend = token;
        console.log('API Request - Using standalone token');
    }
    
    if (tokenToSend) {
        config.headers.Authorization = `Bearer ${tokenToSend}`;
    } else {
        console.log('API Request - No token found');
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

export default API;
