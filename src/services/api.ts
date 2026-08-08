const API_BASE = '/api';

export const getAuthToken = (): string | null => {
  return localStorage.getItem('careeriq_token');
};

export const setAuthToken = (token: string) => {
  localStorage.setItem('careeriq_token', token);
};

export const removeAuthToken = () => {
  localStorage.removeItem('careeriq_token');
};

export const apiFetch = async (endpoint: string, options: RequestInit = {}) => {
  const token = getAuthToken();
  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string> || {}),
  };

  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const contentType = response.headers.get('content-type');

  if (!response.ok) {
    let errorMessage = 'An unexpected server error occurred.';
    try {
      if (contentType && contentType.includes('application/json')) {
        const errorData = await response.json();
        errorMessage = errorData.detail || errorData.message || errorMessage;
      } else {
        errorMessage = await response.text();
      }
    } catch (e) {
      // ignore
    }
    throw new Error(errorMessage);
  }

  if (contentType && contentType.includes('application/json')) {
    return await response.json();
  } else if (contentType && contentType.includes('application/pdf')) {
    return await response.blob();
  }

  return await response.text();
};
