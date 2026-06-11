export const ROLES = {
  ADMIN: 'ADMIN',
  SUPERVISOR: 'SUPERVISOR',
  STUDENT: 'STUDENT',
}

export const ROLE_LABELS = {
  ADMIN: 'Administrateur',
  SUPERVISOR: 'Superviseur',
  STUDENT: 'Étudiant',
}

export const PROJECT_STATUSES = [
  { value: 'pending', label: 'En attente' },
  { value: 'in_progress', label: 'En cours' },
  { value: 'completed', label: 'Terminé' },
  { value: 'cancelled', label: 'Annulé' },
]

export const STATUS_LABELS = PROJECT_STATUSES.reduce((acc, s) => {
  acc[s.value] = s.label
  return acc
}, {})

// Tailwind classes per status for badges.
export const STATUS_STYLES = {
  pending: 'bg-amber-100 text-amber-800',
  in_progress: 'bg-blue-100 text-blue-800',
  completed: 'bg-emerald-100 text-emerald-800',
  cancelled: 'bg-gray-200 text-gray-600',
}

export const ROLE_STYLES = {
  ADMIN: 'bg-ram-red-100 text-ram-red-800',
  SUPERVISOR: 'bg-indigo-100 text-indigo-800',
  STUDENT: 'bg-teal-100 text-teal-800',
}

/** Format an ISO date/datetime to a readable French date. */
export function formatDate(value, withTime = false) {
  if (!value) return '—'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  })
}

/** Extract a readable error message from an Axios error. */
export function apiError(error, fallback = 'Une erreur est survenue.') {
  const res = error?.response?.data
  if (res?.errors) {
    const first = Object.values(res.errors)[0]
    if (Array.isArray(first) && first[0]) return first[0]
  }
  return res?.message || fallback
}
