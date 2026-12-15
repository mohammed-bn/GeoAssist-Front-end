import api from './api'

export const sectorService = {
  getAll: (active = true) =>
    api.get('/secteurs', { params: { active } }),
}
