
import { getAccessToken, getRefreshToken, setTokens, clearTokens } from './auth';

const API_BASE = '/v1'; // Assumes proxy or direct backend URL

interface RequestOptions extends RequestInit {
  headers?: Record<string, string>;
}

async function apiFetch(endpoint: string, options: RequestOptions = {}) {
  const token = getAccessToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers ?? {})
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  let response = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });

  // Handle 401 Token Expiry
  if (response.status === 401) {
    const refreshToken = getRefreshToken();
    if (refreshToken) {
      try {
        const refreshRes = await fetch(`${API_BASE}/sessions/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refresh_token: refreshToken }),
        });

        if (refreshRes.ok) {
          const data = await refreshRes.json();
          setTokens(data.access_token, data.refresh_token);
          
          // Retry original request with new token
          headers['Authorization'] = `Bearer ${data.access_token}`;
          response = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });
        } else {
          clearTokens();
          window.location.href = '/'; // Force logout
        }
      } catch (e) {
        clearTokens();
        window.location.href = '/';
      }
    } else {
        clearTokens();
       // Optional: Redirect to login
    }
  }

  return response;
}

export const API = {
  get: (url: string) => apiFetch(url, { method: 'GET' }),
  post: (url: string, body: any) => apiFetch(url, { method: 'POST', body: JSON.stringify(body) }),
  put: (url: string, body: any) => apiFetch(url, { method: 'PUT', body: JSON.stringify(body) }),
  delete: (url: string) => apiFetch(url, { method: 'DELETE' }),
};
