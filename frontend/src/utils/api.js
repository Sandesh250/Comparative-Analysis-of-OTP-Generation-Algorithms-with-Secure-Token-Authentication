/**
 * api.js — Centralized API Client
 * ================================
 * All fetch calls to the Flask backend.
 * JWT token is stored in module-level variable (NOT localStorage) for security.
 */

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'https://otp-generation-backend.onrender.com/api';

// JWT token stored in memory only — cleared on page refresh (more secure than localStorage)
let authToken = null;

export function setToken(token) {
  authToken = token;
}

export function getToken() {
  return authToken;
}

export function clearToken() {
  authToken = null;
}

/**
 * Base fetch wrapper with error handling and JWT injection.
 */
async function apiFetch(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;

  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  // Inject JWT token if available
  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    const data = await response.json();
    return data;
  } catch (error) {
    return {
      success: false,
      data: {},
      message: `Network error: ${error.message}`,
      timestamp: Date.now() / 1000,
    };
  }
}

// ─── Auth API ────────────────────────────────────────────────

export async function registerUser(username, password, phoneNumber) {
  return apiFetch('/register', {
    method: 'POST',
    body: JSON.stringify({ username, password, phone_number: phoneNumber }),
  });
}

export async function loginUser(username, password) {
  return apiFetch('/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
}

export async function verifyOTP(userId, otp, technique) {
  return apiFetch('/verify-otp', {
    method: 'POST',
    body: JSON.stringify({ user_id: userId, otp, technique }),
  });
}

// ─── OTP Generation API ──────────────────────────────────────

export async function generateOTP(technique, userId) {
  return apiFetch(`/generate/${technique}/${userId}`);
}

// Unauthenticated OTP generation for login flow (before JWT is issued)
export async function generateLoginOTP(technique, userId) {
  return apiFetch(`/generate-login-otp/${technique}/${userId}`);
}

// ─── Benchmark API ───────────────────────────────────────────

export async function runBenchmark() {
  return apiFetch('/benchmark');
}

export async function getBenchmarkStatus() {
  return apiFetch('/benchmark/status');
}

export async function runComplexityBenchmark() {
  return apiFetch('/benchmark/complexity');
}

// ─── Dashboard API ───────────────────────────────────────────

export async function getAuditLogs(userId) {
  return apiFetch(`/audit-logs/${userId}`);
}

export async function getStats() {
  return apiFetch('/stats');
}

// ─── Backup Codes API ────────────────────────────────────────

export async function generateBackupCodes(userId) {
  return apiFetch(`/backup-codes/${userId}`, {
    method: 'POST',
  });
}

export async function getBackupCodesStatus(userId) {
  return apiFetch(`/backup-codes/${userId}`);
}

export async function verifyBackupCode(userId, code) {
  return apiFetch('/verify-backup', {
    method: 'POST',
    body: JSON.stringify({ user_id: userId, code }),
  });
}

// ─── Technique Info API ──────────────────────────────────────

export async function getTechniques() {
  return apiFetch('/techniques');
}

// ─── Health Check ────────────────────────────────────────────

export async function healthCheck() {
  return apiFetch('/health');
}
