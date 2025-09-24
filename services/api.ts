import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000/api';

class ApiService {
  private async getAuthHeaders() {
    const token = await AsyncStorage.getItem('token');
    return {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    };
  }

  private async makeRequest(endpoint: string, options: RequestInit = {}) {
    const headers = await this.getAuthHeaders();
    
    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers: {
        ...headers,
        ...options.headers,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Network request failed');
    }

    return data;
  }

  // Auth endpoints
  async login(username: string, password: string) {
    return this.makeRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  }

  async getProfile() {
    return this.makeRequest('/auth/me');
  }

  async getUsers() {
    return this.makeRequest('/auth/users');
  }

  async createUser(userData: {
    username: string;
    email: string;
    password: string;
    role?: string;
  }) {
    return this.makeRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async deleteUser(userId: string) {
    return this.makeRequest(`/auth/users/${userId}`, {
      method: 'DELETE',
    });
  }

  // Ticket endpoints
  async getTicketStats() {
    return this.makeRequest('/tickets/stats');
  }

  async assignTicket(email: string) {
    return this.makeRequest('/tickets/assign', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  }

  async validateTicket(qrCode: string) {
    return this.makeRequest('/tickets/validate', {
      method: 'POST',
      body: JSON.stringify({ qrCode }),
    });
  }

  async getAllTickets(filters: {
    status?: string;
    page?: number;
    limit?: number;
  } = {}) {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.append(key, value.toString());
    });
    
    const query = params.toString();
    return this.makeRequest(`/tickets${query ? '?' + query : ''}`);
  }

  async searchTickets(email: string) {
    return this.makeRequest(`/tickets/search?email=${encodeURIComponent(email)}`);
  }

  async initializeTickets() {
    return this.makeRequest('/tickets/initialize', {
      method: 'POST',
    });
  }
}

export const api = new ApiService();