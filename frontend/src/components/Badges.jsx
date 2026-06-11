import { ROLE_LABELS, ROLE_STYLES, STATUS_LABELS, STATUS_STYLES } from '../utils/constants'

export function StatusBadge({ status }) {
  return (
    <span className={`badge ${STATUS_STYLES[status] || 'bg-gray-100 text-gray-700'}`}>
      {STATUS_LABELS[status] || status}
    </span>
  )
}

export function RoleBadge({ role }) {
  return (
    <span className={`badge ${ROLE_STYLES[role] || 'bg-gray-100 text-gray-700'}`}>
      {ROLE_LABELS[role] || role}
    </span>
  )
}
