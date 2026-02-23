import axios from 'axios';

// --- CONFIGURARE ---
// IMPORTANT: Verifică portul! Spring Boot e de obicei 8080, tu ai pus 8081.
// Dacă backend-ul tău e pe 8080, schimbă aici.
const API_BASE_URL = 'http://192.168.1.217:8081/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Error handler
const handleError = (error) => {
  if (error.response) {
    console.error('Data Error:', error.response.data);
    throw new Error(error.response.data.message || 'Eroare Server');
  } else if (error.request) {
    console.error('Network Error:', error.request);
    throw new Error('Eroare Rețea: Nu pot contacta serverul. Verifică IP-ul.');
  } else {
    console.error('Error:', error.message);
    throw new Error(error.message);
  }
};

const ApiService = {
  // Members
  members: {
    getAll: async () => {
      try {
        const response = await api.get('/members');
        return response.data;
      } catch (error) { handleError(error); }
    },
    getById: async (id) => {
      try {
        const response = await api.get(`/members/${id}`);
        return response.data;
      } catch (error) { handleError(error); }
    },
    create: async (data) => {
      try {
        const response = await api.post('/members', data);
        return response.data;
      } catch (error) { handleError(error); }
    },
    update: async (id, data) => {
      try {
        const response = await api.put(`/members/${id}`, data);
        return response.data;
      } catch (error) { handleError(error); }
    },
    delete: async (id) => {
      try {
        await api.delete(`/members/${id}`);
      } catch (error) { handleError(error); }
    },
    getByTrainer: async (trainerId) => {
      try {
        const response = await api.get(`/members/trainer/${trainerId}`);
        return response.data;
      } catch (error) { handleError(error); }
    },
  },

  // Trainers
  trainers: {
    getAll: async () => {
      try {
        const response = await api.get('/trainers');
        return response.data;
      } catch (error) { handleError(error); }
    },
  },

  // Membership Types
  membershipTypes: {
    getAll: async () => {
      try {
        const response = await api.get('/membership-types');
        return response.data;
      } catch (error) { handleError(error); }
    },
  },

  // Stats
  stats: {
    getMembersPerTrainer: async () => {
      try {
        const response = await api.get('/stats/members-per-trainer');
        return response.data;
      } catch (error) { handleError(error); }
    },
  },

  // Appointments
  appointments: {
    getAll: async () => {
      try {
        const response = await api.get('/appointments');
        return response.data;
      } catch (error) { handleError(error); }
    },
    create: async (data) => {
      try {
        const response = await api.post('/appointments', data);
        return response.data;
      } catch (error) { handleError(error); }
    },
    delete: async (id) => {
      try {
        await api.delete(`/appointments/${id}`);
      } catch (error) { handleError(error); }
    },
  }
};

export default ApiService;