import axios from 'axios';
import { notifyError, notifyInfo } from '../utils/toast';

const API = axios.create({
    baseURL: 'http://localhost:5000/api',
});

let hasShownSessionToast = false;

// Automatically attach JWT token from localStorage to every request
API.interceptors.request.use((config) => {
    const userInfo = localStorage.getItem('userInfo');
    if (userInfo) {
        const { token } = JSON.parse(userInfo);
        if (token) config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

API.interceptors.response.use(
    (response) => response,
    (error) => {
        const { response, config } = error;
        const requestUrl = config?.url || '';
        const isAuthRequest = requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register');

        if (response?.status === 401 && !isAuthRequest) {
            const message = response.data?.message || 'Your session has expired. Please sign in again.';

            if (!hasShownSessionToast) {
                hasShownSessionToast = true;
                notifyInfo(message, 'Session expired');
                window.dispatchEvent(new Event('auth:logout'));

                window.setTimeout(() => {
                    hasShownSessionToast = false;
                    if (window.location.pathname !== '/login') {
                        window.location.href = '/login';
                    }
                }, 300);
            }
        } else if (response?.status === 403) {
            notifyError(response.data?.message || 'You do not have access to perform this action.', 'Unauthorized');
        }

        return Promise.reject(error);
    }
);

// Auth
export const register = (data) => API.post('/auth/register', data);
export const login = (data) => API.post('/auth/login', data);
export const changePassword = (data) => API.put('/auth/change-password', data);
export const createAdminQrSession = (data) => API.post('/auth/admin-qr-session', data);
export const getAdminQrSessionStatus = (sessionToken) => API.get(`/auth/admin-qr-session/${sessionToken}/status`);
export const getAdminQrApprovalDetails = (approveToken) => API.get(`/auth/admin-qr-approve/${approveToken}`);
export const approveAdminQrSession = (approveToken) => API.post(`/auth/admin-qr-approve/${approveToken}`);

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
export const respondToConnection = (id, status) => API.put(`/connections/${id}`, { status });
export const getMyConnectionStatus = () => API.get('/connections/my-status');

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
