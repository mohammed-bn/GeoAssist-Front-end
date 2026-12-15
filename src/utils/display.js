export const interventionStatusLabels = {
  a_prendre_en_charge: 'À prendre en charge',
  affectee: 'Affectée',
  en_cours: 'En cours',
  terminee: 'Terminée',
}

export function formatDate(value) {
  if (!value) return '—'

  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? '—'
    : new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeStyle: 'short' }).format(date)
}
