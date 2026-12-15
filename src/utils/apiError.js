export function getApiError(error) {
  if (error?.response?.data?.message) {
    return error.response.data.message
  }

  if (error?.request) {
    return 'Impossible de contacter le serveur. Vérifiez que le backend est démarré.'
  }

  return error?.message || 'Une erreur inattendue est survenue.'
}
