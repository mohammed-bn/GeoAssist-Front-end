import api from './api'

export const statisticsService = {
  getSectorStatistics: (params) =>
    api.get('/statistiques/secteurs', { params }),
}
