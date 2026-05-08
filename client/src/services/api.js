import axios from 'axios';
import { notifyError, notifyInfo } from '../utils/toast';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';
const ASSET_BASE_URL = (import.meta.env.VITE_ASSET_BASE_URL || '').replace(/\/$/, '');

const API = axios.create({
    baseURL: API_BASE_URL,
});

let hasShownSessionToast = false;

const getStoredToken = () => {
    const userInfo = localStorage.getItem('userInfo');
    if (!userInfo) return '';

    try {
        return JSON.parse(userInfo)?.token || '';
    } catch {
        return '';
    }
};

const fetchJson = async (path, options = {}) => {
    const token = getStoredToken();
    const response = await fetch(path, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...(options.headers || {}),
        },
    });

    const text = await response.text();
    let data = {};

    try {
        data = text ? JSON.parse(text) : {};
    } catch {
        data = { message: text || 'Unexpected server response' };
    }

    if (!response.ok) {
        const error = new Error(data.message || 'Request failed');
        error.response = { status: response.status, data };
        throw error;
    }

    return { data };
};

const buildBlogPath = (id = '') => `/blogs/${encodeURIComponent(String(id).trim())}`;

export const resolveAssetUrl = (assetPath) => {
    if (!assetPath) return '';
    if (/^(https?:\/\/|data:|blob:)/i.test(assetPath)) return assetPath;

    const normalizedPath = assetPath.startsWith('/') ? assetPath : `/${assetPath}`;
    return ASSET_BASE_URL ? `${ASSET_BASE_URL}${normalizedPath}` : normalizedPath;
};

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
        const userInfo = localStorage.getItem('userInfo');
        const hasToken = Boolean(userInfo && JSON.parse(userInfo)?.token);

        if (response?.status === 401 && !isAuthRequest && hasToken) {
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
            notifyError(response.data?.message || 'You cannot do that action.', 'Access denied');
        }

        return Promise.reject(error);
    }
);

// Auth
export const register = (data) => API.post('/auth/register', data);
export const login = (data) => API.post('/auth/login', data);
export const changePassword = (data) => API.put('/auth/change-password', data);
export const forgotPassword = (data) => API.post('/auth/forgot-password', data);
export const verifyResetCode = (data) => API.post('/auth/verify-reset-code', data);
export const resetPassword = (data) => API.put('/auth/reset-password', data);

// Profile
export const getProfile = () => API.get('/profile/me');
export const updateProfile = (data) => API.put('/profile/me', data);
export const uploadCV = (data) => API.post('/profile/upload-cv', data);
export const uploadPhoto = (data) => API.post('/profile/upload-photo', data);
export const getAdminPreferences = () => API.get('/admin/preferences');
export const updateAdminPreferences = (data) => API.put('/admin/preferences', data);
export const getFeatureFlags = () => API.get('/feature-flags');
export const getAdminFeatureFlags = () => API.get('/feature-flags/admin');
export const updateFeatureFlag = (key, data) => API.put(`/feature-flags/admin/${key}`, data);

// Feedback
export const submitFeedback = (data) => API.post('/feedback', data);
export const getFeedback = () => API.get('/feedback');
export const deleteFeedback = (id) => API.delete(`/feedback/${id}`);

// Blogs
export const createBlog = (data) =>
    fetchJson('/api/blogs', {
        method: 'POST',
        body: JSON.stringify({
            title: String(data?.title || '').trim(),
            content: String(data?.content || '').trim(),
        }),
    });
export const getBlogs = (params) => API.get('/blogs', { params });
export const getMyBlogs = () => API.get('/blogs?mine=true');
export const getBlog = (id) => {
    const path = buildBlogPath(id);
    console.debug('[BlogAPI] getBlog request', {
        id,
        url: `${API_BASE_URL}${path}`,
    });
    return API.get(path);
};
export const updateBlog = (id, data) =>
    fetchJson(`/api${buildBlogPath(id)}`, {
        method: 'PUT',
        body: JSON.stringify({
            title: String(data?.title || '').trim(),
            content: String(data?.content || '').trim(),
            ...(data?.status ? { status: data.status } : {}),
        }),
    });
export const deleteBlog = (id) => {
    const path = buildBlogPath(id);
    console.debug('[BlogAPI] deleteBlog request', {
        id,
        url: `${API_BASE_URL}${path}`,
    });
    return API.delete(path);
};
export const likeBlog = (id) => API.post(`/blogs/${id}/like`);
export const commentBlog = (id, text) => API.post(`/blogs/${id}/comment`, { text });

// Internships
export const getInternships = () => API.get('/internships');
export const getInternship = (id) => API.get(`/internships/${id}`);
export const createInternship = (data) => API.post('/internships', data);
export const getInternshipComments = (id) => API.get(`/internships/${id}/comments`);
export const addInternshipComment = (id, commentText) => API.post(`/internships/${id}/comments`, { commentText });
export const getHrDashboard = () => API.get('/hr/dashboard');
export const getHrPosts = () => API.get('/hr/posts');
export const createHrPost = (data) => API.post('/hr/posts', data);
export const updateHrPost = (id, data) => API.put(`/hr/posts/${id}`, data);
export const deleteHrPost = (id) => API.delete(`/hr/posts/${id}`);
export const getHrApplications = (internshipId) =>
    API.get('/hr/applications', {
        params: internshipId ? { internshipId } : {},
    });
export const respondToHrApplication = (id, data) => API.put(`/hr/applications/${id}/respond`, data);

// Contact
export const submitContactForm = (data) => API.post('/contact', data);

// Assessments
export const saveAssessmentResult = (data) => API.post('/assessments', data);
export const getMyAssessmentHistory = () => API.get('/assessments/my-history');
export const getAssessmentAiRecommendations = (data) => API.post('/assessments/ai-recommendations', data);
export const generateAssessmentQuiz = (data) => API.post('/assessments/generate-quiz', data);

// Applications
export const applyForInternship = (data) => API.post('/applications', data);
export const getMyApplications = () => API.get('/applications/my-applications');

// Daily Diary Submissions
export const submitDiaryEntry = (data) => {
    // If data is FormData, let Axios handle the Content-Type automatically
    if (data instanceof FormData) {
        return API.post('/diary/submit', data, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
    }
    // Fallback for JSON data (if needed)
    return API.post('/diary/submit', data);
};
export const getTodayStatus = () => API.get('/diary/today-status');
export const getMySubmissions = () => API.get('/diary/my-submissions');
export const getPendingDiarySubmissions = () => API.get('/diary/pending');
export const respondToDiaryEntry = (id, data) => API.put(`/diary/respond/${id}`, data);

// Intern-Supervisor Connections
export const getSupervisors = (params = {}) => API.get('/supervisors', { params });
export const sendConnectionRequest = (data) => API.post('/connections/request', data);
export const createConnectionRequest = (data) => API.post('/connections/request', data); // Alias for compatibility
export const getPendingConnections = () => API.get('/connections/pending');
export const respondToConnection = (id, payload) =>
    API.put(`/connections/respond/${id}`, typeof payload === 'string' ? { status: payload } : payload);
export const getMyConnectionStatus = () => API.get('/connections/my-status');
export const updateSupervisorOnboarding = (data) => API.put('/supervisors/onboarding', data);
export const getSupervisorDashboard = () => API.get('/supervisors/dashboard');
export const getConnectedInterns = () => API.get('/connections');
export const getInternAttendance = (internId) => API.get(`/diary/attendance/${internId}`);
export const getInternSubmissionsAndLeaves = (internId) => API.get(`/diary/intern/${internId}`);
export const deleteConnection = (internId) => API.delete(`/connections/${internId}`);

// Leave Requests
export const submitLeaveRequest = (data) => API.post('/leave/request', data);
export const getMyLeaveRequests = () => API.get('/leave/my-requests');
export const getPendingLeaveRequests = () => API.get('/leave/pending');
export const respondToLeaveRequest = (id, data) => API.put(`/leave/respond/${id}`, data);
export const getLeaveStats = () => API.get('/leave/stats');

// Daily Diary Submissions
export const getAllSubmissions = () => API.get('/diary/all-submissions');
export const getDiaryStats = () => API.get('/diary/stats');

// Admin
export const getAdminDashboard = () => API.get('/admin/dashboard');
export const getAdminUsers = () => API.get('/admin/users');
export const createAdminUser = (data) => API.post('/admin/users', data);
export const updateAdminUser = (id, data) => API.put(`/admin/users/${id}`, data);
export const deleteAdminUser = (id) => API.delete(`/admin/users/${id}`);
export const getAdminLogs = (params = {}) => API.get('/admin/logs', { params });
export const getAdminLogStats = () => API.get('/admin/logs/stats');
export const getAdminInternships = (status = 'pending') =>
    API.get('/admin/internships', {
        params: status ? { status } : {},
    });
export const getAdminRoles = () => API.get('/admin/roles');
export const getAdminPermissions = () => API.get('/admin/roles/permissions');
export const createAdminRole = (data) => API.post('/admin/roles', data);
export const updateAdminRole = (id, data) => API.put(`/admin/roles/${id}`, data);
export const deleteAdminRole = (id) => API.delete(`/admin/roles/${id}`);
export const approveAdminInternship = (id) => {
    console.debug('[AdminInternships] approve request', { id, url: `${API_BASE_URL}/admin/internships/${id}/approve` });
    return API.put(`/admin/internships/${id}/approve`);
};
export const rejectAdminInternship = (id, data = {}) => {
    console.debug('[AdminInternships] reject request', { id, url: `${API_BASE_URL}/admin/internships/${id}/reject` });
    return API.put(`/admin/internships/${id}/reject`, data);
};

export default API;
