import api from './api'

export const technicianService = {
  updatePosition: (geoPoint) =>
    api.patch('/techniciens/me/position', { geoPoint }),
  updateAvailability: (disponibilite) =>
    api.patch('/techniciens/me/disponibilite', { disponibilite }),
}

  