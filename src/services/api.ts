const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');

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

  const url = `${API_BASE}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

  let response: Response;
  try {
    response = await fetch(url, {
      ...options,
      headers,
    });
  } catch (err: any) {
    console.error('[CareerIQ Network Error]', err);
    throw new Error('Unable to connect to the server. Please check your network connection.');
  }

  const contentType = response.headers.get('content-type') || '';

  if (!response.ok) {
    let errorMessage = 'An unexpected server error occurred.';
    try {
      if (contentType.includes('application/json')) {
        const errorData = await response.json();
        errorMessage = errorData.detail || errorData.message || errorMessage;
      } else {
        const text = await response.text();
        console.error('[CareerIQ Non-JSON Response Error]', response.status, text.slice(0, 300));
        if (response.status === 404) {
          errorMessage = 'Unable to connect to the backend server (Endpoint Not Found).';
        } else if (response.status === 500) {
          errorMessage = 'Server configuration error. Please try again later.';
        } else {
          errorMessage = `Server error (${response.status}).`;
        }
      }
    } catch (e) {
      console.error('[CareerIQ Parse Error]', e);
    }
    throw new Error(errorMessage);
  }

  if (contentType.includes('application/json')) {
    return await response.json();
  } else if (contentType.includes('application/pdf')) {
    return await response.blob();
  }

  const textContent = await response.text();
  if (textContent.trim().startsWith('<!DOCTYPE html') || textContent.trim().startsWith('<html')) {
    console.error('[CareerIQ HTML Fallback Error]', endpoint, textContent.slice(0, 300));
    throw new Error('Unable to connect to the backend server. Received invalid API response.');
  }

  return textContent;
};
