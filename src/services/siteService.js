import api from './api'

export const siteService = {
  getAll: () => api.get('/sites'),
  create: (site) => api.post('/sites', site),
  update: (id, site) => api.patch(`/sites/${id}`, site),
}
