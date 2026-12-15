import api from './api'

export const interventionService = {
  getAll: (filters = {}) => api.get('/interventions', { params: filters }),
  getNearby: (radiusKm) =>
    api.get('/interventions/proches', { params: { radiusKm } }),
  getById: (id) => api.get(`/interventions/${id}`),
  create: (intervention) => api.post('/interventions', intervention),
  takeInCharge: (id, radiusKm) =>
    api.patch(`/interventions/${id}/prise-en-charge`, { radiusKm }),
  updateStatus: (id, status) =>
    api.patch(`/interventions/${id}/statut`, { status }),
  addNote: (id, content) =>
    api.post(`/interventions/${id}/notes`, { content }),
}
