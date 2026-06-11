import { useEffect, useState } from 'react'
import { Ban, CheckCircle2, Pencil, Plus, Trash2, UserPlus, Users as UsersIcon } from 'lucide-react'
import { usersApi } from '../api'
import { useAuth } from '../context/AuthContext'
import { apiError, formatDate, ROLES } from '../utils/constants'
import PageHeader from '../components/PageHeader'
import Spinner from '../components/Spinner'
import EmptyState from '../components/EmptyState'
import { RoleBadge } from '../components/Badges'
import UserFormModal from '../components/UserFormModal'
import ConfirmDialog from '../components/ConfirmDialog'

const FILTERS = [
  { key: '', label: 'Tous' },
  { key: ROLES.SUPERVISOR, label: 'Superviseurs' },
  { key: ROLES.STUDENT, label: 'Étudiants' },
]

export default function Users() {
  const { user: currentUser } = useAuth()
  const [users, setUsers] = useState([])
  const [filter, setFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [actionLoading, setActionLoading] = useState(false)

  const load = () => {
    setLoading(true)
    usersApi
      .list(filter || undefined)
      .then(setUsers)
      .catch((e) => setError(apiError(e)))
      .finally(() => setLoading(false))
  }

  useEffect(load, [filter])

  const toggleActive = async (u) => {
    try {
      await usersApi.toggleActive(u.id)
      load()
    } catch (e) {
      setError(apiError(e))
    }
  }

  const confirmDelete = async () => {
    if (!deleting) return
    setActionLoading(true)
    try {
      await usersApi.remove(deleting.id)
      setDeleting(null)
      load()
    } catch (e) {
      setError(apiError(e))
    } finally {
      setActionLoading(false)
    }
  }

  return (
    <>
      <PageHeader
        title="Utilisateurs"
        subtitle="Créez et gérez les comptes superviseurs et étudiants."
        actions={
          <button
            className="btn btn-primary"
            onClick={() => {
              setEditing(null)
              setFormOpen(true)
            }}
          >
            <UserPlus size={18} /> Nouvel utilisateur
          </button>
        }
      />

      <div className="mb-4 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              filter === f.key ? 'bg-ram-red text-white' : 'bg-white text-gray-600 hover:bg-gray-100'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      {loading ? (
        <Spinner className="py-20" label="Chargement des utilisateurs…" />
      ) : users.length === 0 ? (
        <EmptyState icon={UsersIcon} title="Aucun utilisateur" description="Créez un premier compte." />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-400">
                <tr>
                  <th className="px-5 py-3 font-medium">Nom</th>
                  <th className="px-5 py-3 font-medium">E-mail</th>
                  <th className="px-5 py-3 font-medium">Rôle</th>
                  <th className="px-5 py-3 font-medium">Statut</th>
                  <th className="px-5 py-3 font-medium">Créé le</th>
                  <th className="px-5 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-gray-50">
                    <td className="px-5 py-3 font-medium text-gray-900">{u.name}</td>
                    <td className="px-5 py-3 text-gray-500">{u.email}</td>
                    <td className="px-5 py-3"><RoleBadge role={u.role} /></td>
                    <td className="px-5 py-3">
                      {u.is_active ? (
                        <span className="badge bg-emerald-100 text-emerald-800">Actif</span>
                      ) : (
                        <span className="badge bg-gray-200 text-gray-600">Désactivé</span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-gray-400">{formatDate(u.created_at)}</td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-1">
                        {u.id !== currentUser?.id && u.role !== ROLES.ADMIN && (
                          <button
                            className="btn btn-ghost p-1.5"
                            title={u.is_active ? 'Désactiver' : 'Activer'}
                            onClick={() => toggleActive(u)}
                          >
                            {u.is_active ? (
                              <Ban size={16} className="text-amber-600" />
                            ) : (
                              <CheckCircle2 size={16} className="text-emerald-600" />
                            )}
                          </button>
                        )}
                        <button
                          className="btn btn-ghost p-1.5"
                          title="Modifier"
                          onClick={() => {
                            setEditing(u)
                            setFormOpen(true)
                          }}
                        >
                          <Pencil size={16} />
                        </button>
                        {u.id !== currentUser?.id && u.role !== ROLES.ADMIN && (
                          <button
                            className="btn btn-ghost p-1.5 text-ram-red hover:bg-red-50"
                            title="Supprimer"
                            onClick={() => setDeleting(u)}
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <UserFormModal open={formOpen} onClose={() => setFormOpen(false)} user={editing} onSaved={load} />

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        loading={actionLoading}
        title="Supprimer l'utilisateur"
        message={`Supprimer définitivement « ${deleting?.name} » ?`}
      />
    </>
  )
}
