import { AnalysisResponse, AssistantResponse, CropsCatalog, DiagnosisHistoryItem, UserProfile } from '../types';

const API_BASE = '/api';

function getAuthHeader(): Record<string, string> {
  const token = localStorage.getItem('agriscan_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export const apiService = {
  async getHealth() {
    const res = await fetch(`${API_BASE}/health`);
    if (!res.ok) throw new Error('Failed to fetch backend health');
    return res.json();
  },

  async getCrops(): Promise<CropsCatalog> {
    const res = await fetch(`${API_BASE}/crops`);
    if (!res.ok) throw new Error('Failed to fetch supported crops');
    return res.json();
  },

  async analyzeCrop(formData: FormData): Promise<AnalysisResponse> {
    const res = await fetch(`${API_BASE}/analyze`, {
      method: 'POST',
      headers: {
        ...getAuthHeader(),
      },
      body: formData,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Analysis failed' }));
      throw new Error(err.detail || 'Analysis request failed');
    }
    return res.json();
  },

  async askAssistant(payload: {
    question: string;
    crop_type?: string;
    predicted_disease?: string;
    language?: string;
  }): Promise<AssistantResponse> {
    const res = await fetch(`${API_BASE}/assistant`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Assistant query failed');
    return res.json();
  },

  async login(email: string, password: string): Promise<{ access_token: string; user_email: string; preferred_language: string }> {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Invalid credentials' }));
      throw new Error(err.detail || 'Login failed');
    }
    return res.json();
  },

  async register(email: string, password: string, preferred_language: string): Promise<{ access_token: string; user_email: string }> {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, preferred_language }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: 'Registration failed' }));
      throw new Error(err.detail || 'Registration failed');
    }
    return res.json();
  },

  async getMe(): Promise<UserProfile> {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: getAuthHeader(),
    });
    if (!res.ok) throw new Error('Not authenticated');
    return res.json();
  },

  async getDiagnoses(): Promise<DiagnosisHistoryItem[]> {
    const res = await fetch(`${API_BASE}/diagnoses`, {
      headers: getAuthHeader(),
    });
    if (!res.ok) throw new Error('Failed to fetch history');
    return res.json();
  },

  async deleteDiagnosis(id: number): Promise<void> {
    const res = await fetch(`${API_BASE}/diagnoses/${id}`, {
      method: 'DELETE',
      headers: getAuthHeader(),
    });
    if (!res.ok) throw new Error('Failed to delete diagnosis');
  }
};
