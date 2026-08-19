import axios from 'axios';

// Base URL: target port 5000 or Vite proxy
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// Get or create unique Tenant ID per browser profile / session
export const getTenantId = () => {
  let tenantId = localStorage.getItem('saas_tenant_id');
  if (!tenantId) {
    tenantId = `tenant_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    localStorage.setItem('saas_tenant_id', tenantId);
  }
  return tenantId;
};

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
});

// Intercept requests to inject browser profile tenant ID header
api.interceptors.request.use((config) => {
  const tenantId = getTenantId();
  config.headers['x-tenant-id'] = tenantId;
  return config;
});

/**
 * Check Express Backend status
 */
export const checkHealth = async () => {
  try {
    const response = await api.get('/health');
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

/**
 * SaaS Gmail Status Check for Authenticated User
 */
export const getGmailSaaSStatus = async () => {
  try {
    const response = await api.get('/api/gmail/status');
    return response.data;
  } catch (error) {
    return { connected: false, error: error.message };
  }
};

/**
 * Disconnect SaaS Gmail Account for Authenticated User
 */
export const disconnectGmailSaaS = async () => {
  try {
    const response = await api.post('/api/gmail/disconnect');
    return response.data;
  } catch (error) {
    return { success: false, error: error.message };
  }
};

/**
 * Test SaaS Gmail API Connection for Authenticated User
 */
export const testGmailSaaSConnection = async () => {
  try {
    const response = await api.get('/api/gmail/test');
    return response.data;
  } catch (error) {
    return { connected: false, error: error.message };
  }
};

/**
 * Get OAuth Redirect URL for Connect Gmail button
 */
export const getConnectGmailRedirectUrl = () => {
  const tenantId = getTenantId();
  return `${BASE_URL}/api/gmail/auth?redirect=true&tenantId=${encodeURIComponent(tenantId)}`;
};

/**
 * Fetch Job Openings list for authenticated user
 */
export const getJobs = async () => {
  try {
    const response = await api.get('/api/jobs');
    return response.data;
  } catch (error) {
    return { success: false, error: error.message, jobs: [] };
  }
};

/**
 * Create a new Job Opening
 */
export const createJob = async (jobData) => {
  try {
    const response = await api.post('/api/jobs', jobData);
    return response.data;
  } catch (error) {
    return { success: false, error: error.message };
  }
};

/**
 * Find Candidates for a specific Job Opening from connected Gmail
 */
export const findCandidates = async (jobId, jobData = null) => {
  try {
    const payload = jobId ? { jobId } : (jobData || {});
    const response = await api.post('/api/candidates/find-candidates', payload);
    return response.data;
  } catch (error) {
    return {
      success: false,
      code: error.response?.data?.code || 'FIND_CANDIDATES_FAILED',
      message: error.response?.data?.message || 'Failed to search candidate emails',
      candidates: [],
    };
  }
};

/**
 * Fetch raw emails from Gmail
 */
export const fetchEmails = async (limit = 10, query = '') => {
  try {
    const response = await api.get('/fetch-emails', {
      params: { limit, query },
    });
    return response.data;
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || 'Failed to fetch emails',
      error: error.message,
    };
  }
};

/**
 * Fetch candidates & resumes with attachments for authenticated SaaS user
 */
export const fetchResumes = async (limit = 20) => {
  try {
    const response = await api.get('/api/gmail/candidates', { params: { limit } });
    return response.data;
  } catch (error) {
    return { success: false, message: error.response?.data?.message || 'Failed to fetch resume emails', error: error.message };
  }
};

/** Get all test paper sets (HR) */
export const getTests = async () => {
  try {
    const res = await api.get('/api/tests');
    return res.data;
  } catch (e) {
    return { success: false, tests: [], message: e.response?.data?.message || e.message };
  }
};

/** Seed default MERN Stack test sets (HR) */
export const seedTests = async () => {
  try {
    const res = await api.post('/api/tests/seed');
    return res.data;
  } catch (e) {
    return { success: false, message: e.response?.data?.message || e.message };
  }
};

/** Send test links to selected candidate emails (HR) */
export const sendTestLinks = async (testPaperId, candidateEmails) => {
  try {
    const res = await api.post('/api/tests/send-link', { testPaperId, candidateEmails });
    return res.data;
  } catch (e) {
    return { success: false, message: e.response?.data?.message || e.message };
  }
};

/** Get test results for a test paper (HR) */
export const getTestResults = async (testId) => {
  try {
    const res = await api.get(`/api/tests/${testId}/results`);
    return res.data;
  } catch (e) {
    return { success: false, message: e.response?.data?.message || e.message };
  }
};

/** PUBLIC: Get test paper by token (Candidate) */
export const getAttemptByToken = async (token) => {
  try {
    const res = await axios.get(`${BASE_URL}/api/tests/attempt/${token}`);
    return res.data;
  } catch (e) {
    return { success: false, message: e.response?.data?.message || e.message };
  }
};

/** PUBLIC: Submit test answers (Candidate) */
export const submitAttempt = async (token, answers) => {
  try {
    const res = await axios.post(`${BASE_URL}/api/tests/attempt/${token}/submit`, { answers });
    return res.data;
  } catch (e) {
    return { success: false, message: e.response?.data?.message || e.message };
  }
};

export default api;

