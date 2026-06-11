import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays, FolderKanban, Pencil, Plus, Trash2, Users } from 'lucide-react'
import { projectsApi } from '../api'
import { useAuth } from '../context/AuthContext'
import { apiError, formatDate, ROLES } from '../utils/constants'
import PageHeader from '../components/PageHeader'
import Spinner from '../components/Spinner'
import EmptyState from '../components/EmptyState'
import { StatusBadge } from '../components/Badges'
import ProjectFormModal from '../components/ProjectFormModal'
import ConfirmDialog from '../components/ConfirmDialog'

export default function Projects() {
  const { user, role } = useAuth()
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  const canCreate = role === ROLES.SUPERVISOR
  const canManage = (p) => role === ROLES.ADMIN || (role === ROLES.SUPERVISOR && p.supervisor?.id === user?.id)

  const load = () => {
    setLoading(true)
    projectsApi
      .list()
      .then(setProjects)
      .catch((e) => setError(apiError(e)))
      .finally(() => setLoading(false))
  }

  useEffect(load, [])

  const onSaved = () => load()

  const confirmDelete = async () => {
    if (!deleting) return
    setDeleteLoading(true)
    try {
      await projectsApi.remove(deleting.id)
      setDeleting(null)
      load()
    } catch (e) {
      setError(apiError(e))
    } finally {
      setDeleteLoading(false)
    }
  }

  return (
    <>
      <PageHeader
        title="Projets"
        subtitle={
          role === ROLES.STUDENT
            ? 'Les projets auxquels vous êtes assigné.'
            : role === ROLES.SUPERVISOR
            ? 'Les projets que vous supervisez.'
            : "Tous les projets de la plateforme."
        }
        actions={
          canCreate && (
            <button
              className="btn btn-primary"
              onClick={() => {
                setEditing(null)
                setFormOpen(true)
              }}
            >
              <Plus size={18} /> Nouveau projet
            </button>
          )
        }
      />

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      {loading ? (
        <Spinner className="py-20" label="Chargement des projets…" />
      ) : projects.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="Aucun projet"
          description={
            canCreate
              ? 'Commencez par créer votre premier projet.'
              : "Aucun projet ne vous a encore été assigné."
          }
          action={
            canCreate && (
              <button className="btn btn-primary" onClick={() => setFormOpen(true)}>
                <Plus size={18} /> Nouveau projet
              </button>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {projects.map((p) => (
            <div key={p.id} className="card flex flex-col p-5 transition-shadow hover:shadow-md">
              <div className="mb-2 flex items-start justify-between gap-2">
                <Link to={`/projects/${p.id}`} className="font-semibold text-gray-900 hover:text-ram-red">
                  {p.title}
                </Link>
                <StatusBadge status={p.status} />
              </div>
              <p className="mb-4 line-clamp-2 flex-1 text-sm text-gray-500">
                {p.description || 'Aucune description.'}
              </p>
              <div className="space-y-1.5 text-xs text-gray-500">
                <div className="flex items-center gap-2">
                  <Users size={14} /> {p.students_count ?? 0} étudiant(s) · {p.progress_count ?? 0} progression(s)
                </div>
                <div className="flex items-center gap-2">
                  <CalendarDays size={14} /> {formatDate(p.start_date)} → {formatDate(p.end_date)}
                </div>
                {role !== ROLES.STUDENT && p.supervisor && (
                  <div className="text-gray-400">Superviseur : {p.supervisor.name}</div>
                )}
              </div>

              <div className="mt-4 flex items-center gap-2 border-t border-gray-100 pt-3">
                <Link to={`/projects/${p.id}`} className="btn btn-outline px-3 py-1.5 text-xs">
                  Détails
                </Link>
                {canManage(p) && (
                  <>
                    <button
                      className="btn btn-ghost px-2 py-1.5 text-xs"
                      onClick={() => {
                        setEditing(p)
                        setFormOpen(true)
                      }}
                    >
                      <Pencil size={14} /> Modifier
                    </button>
                    <button
                      className="btn btn-ghost ml-auto px-2 py-1.5 text-xs text-ram-red hover:bg-red-50"
                      onClick={() => setDeleting(p)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <ProjectFormModal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        project={editing}
        onSaved={onSaved}
      />

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        loading={deleteLoading}
        title="Supprimer le projet"
        message={`Voulez-vous vraiment supprimer « ${deleting?.title} » ? Cette action est irréversible et supprimera aussi les progressions associées.`}
      />
    </>
  )
}
