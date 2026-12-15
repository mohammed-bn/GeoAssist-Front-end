import api from './api'

const normalizeUser = (user) => {
  if (!user || !['client', 'technicien', 'technician'].includes(user.role)) {
    throw new Error('Le serveur a renvoyé un profil utilisateur invalide.')
  }

  return {
    ...user,
    role: user.role === 'technicien' ? 'technician' : user.role,
  }
}

export const authService = {
  login: async ({ email, password }) => {
    const response = await api.post('/auth/login', {
      emailAddress: email,
      password,
    })
    const session = response.data.data

    if (!session?.token || !session.user) {
      throw new Error('Le serveur a renvoyé une réponse de connexion invalide.')
    }

    return {
      ...session,
      user: normalizeUser(session.user),
    }
  },
  getCurrentUser: async () => {
    const response = await api.get('/auth/me')
    return normalizeUser(response.data.data)
  },
}
