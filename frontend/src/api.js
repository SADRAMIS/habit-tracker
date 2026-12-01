const API_URL = '/api/v1';

function getToken() {
  return localStorage.getItem('token');
}

async function request(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...options.headers };
  const token = getToken();

  if (token) headers['Authorization'] = `Bearer ${token}`;

  const response = await fetch(`${API_URL}${path}`, { ...options, headers });

  if (!response.ok) {
    if (response.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/'; // редирект на логин
    }
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || 'Ошибка запроса');
  }

  if (response.status === 204 || response.headers.get('content-length') === '0') {
      return null;
    }

  return response.json();
}
async function requestText(path, options = {}) {
  const headers = { ...options.headers };
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const response = await fetch(`${API_URL}${path}`, { ...options, headers });

  if (!response.ok) {
    if (response.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/';
    }
    throw new Error('Ошибка запроса');
  }

  return response.text();
}

export const api = {
  register: (data) => request('/users/register', { method: 'POST', body: JSON.stringify(data) }),
  login: (data) => request('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  getGoals: () => request('/goals'),
  getGoalById: (goalId) => request(`/goals/${goalId}`),
  createGoal: (data) => request('/goals', { method: 'POST', body: JSON.stringify(data) }),
  completeGoal: (goalId) => request(`/goals/${goalId}/complete`, { method: 'POST' }),
  deleteGoal: (goalId) => request(`/goals/${goalId}`, { method: 'DELETE' }),
  addProgress: (data) => request('/progress', { method: 'POST', body: JSON.stringify(data) }),
  getProgressHistory: (goalId) => request(`/progress/${goalId}`),
  startExport: () => request('/export/goals', { method: 'POST' }),
  getExport: (taskId) => request(`/export/${taskId}`),
  getExportRaw: (taskId) => requestText(`/export/${taskId}`),
  updateGoal: (goalId, data) => request(`/goals/${goalId}`, { method: 'PUT', body: JSON.stringify(data) }),
  getAllProgress: () => request('/progress/all'),
  getAllCards: () => request('/cards'),
  getDueCards: () => request('/cards/due'),
  createCard: (data) => request('/cards', { method: 'POST', body: JSON.stringify(data) }),
  reviewCard: (id, quality) => request(`/cards/${id}/review`, { method: 'POST', body: JSON.stringify({ quality }) }),
  deleteCard: (id) => request(`/cards/${id}`, { method: 'DELETE' }),
  importCards: (data) => request('/cards/import', { method: 'POST', body: JSON.stringify(data) }),
  getCardsByGoal: (goalId) => request(`/cards/by-goal/${goalId}`),
  getAllStudyTopics: () => request('/study'),
  getStudyTopic: (id) => request(`/study/${id}`),
  getAllFeynman: () => request('/feynman'),
  getFeynmanStreak: () => request('/feynman/streak'),
  getFeynmanByTopic: (topicId) => request(`/feynman/by-topic/${topicId}`),
  createFeynman: (data) => request('/feynman', { method: 'POST', body: JSON.stringify(data) }),
  getMemoryStats: () => request('/cards/stats'),
  getAllHabits: () => request('/habits'),
  createHabit: (data) => request('/habits', { method: 'POST', body: JSON.stringify(data) }),
  toggleHabit: (id) => request(`/habits/${id}/toggle`, { method: 'POST' }),
  incrementHabit: (id) => request(`/habits/${id}/increment`, { method: 'POST' }),
  deleteHabit: (id) => request(`/habits/${id}`, { method: 'DELETE' }),
  search: (query) => request(`/search?q=${encodeURIComponent(query)}`),
  createFocusSession: (data) => request('/focus', { method: 'POST', body: JSON.stringify(data) }),
  getFocusStats: () => request('/focus/stats'),
  startInterview: (mode) => request('/interview/start', { method: 'POST', body: JSON.stringify({ mode }) }),
  sendInterviewMessage: (id, content) => request(`/interview/${id}/message`, { method: 'POST', body: JSON.stringify({ content }) }),
  getInterviewSessions: () => request('/interview'),
  getInterviewSession: (id) => request(`/interview/${id}`),
  generateInterviewCards: (id) => request(`/interview/${id}/generate-cards`, { method: 'POST' }),
  getCharacterStats: () => request('/character/stats'),
  getBooks: () => request('/books'),
  createBook: (data) => request('/books', { method: 'POST', body: JSON.stringify(data) }),
  updateBookProgress: (id, currentPage) => request(`/books/${id}/progress`, { method: 'PATCH', body: JSON.stringify({ currentPage }) }),
  updateBookStatus: (id, status) => request(`/books/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  deleteBook: (id) => request(`/books/${id}`, { method: 'DELETE' }),
  saveHealthLog: (data) => request('/health/log', { method: 'POST', body: JSON.stringify(data) }),
  getHealthDashboard: () => request('/health/dashboard'),
  getStarsInvoice: () => request('/subscription/stars-invoice'),
};