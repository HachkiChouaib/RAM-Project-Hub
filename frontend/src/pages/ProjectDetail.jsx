import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  CalendarDays,
  Download,
  ExternalLink,
  MessageSquarePlus,
  Pencil,
  Plus,
  Send,
  Trash2,
  UserCircle2,
} from 'lucide-react'
import { commentsApi, progressApi, projectsApi } from '../api'
import { useAuth } from '../context/AuthContext'
import { apiError, formatDate, ROLES } from '../utils/constants'
import Spinner from '../components/Spinner'
import EmptyState from '../components/EmptyState'
import { StatusBadge } from '../components/Badges'
import ProjectFormModal from '../components/ProjectFormModal'
import ProgressFormModal from '../components/ProgressFormModal'
import ConfirmDialog from '../components/ConfirmDialog'

function CommentThread({ progress, canComment, onReload }) {
  const [content, setContent] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  const send = async (e) => {
    e.preventDefault()
    if (!content.trim()) return
    setSending(true)
    setError('')
    try {
      await commentsApi.create(progress.id, content.trim())
      setContent('')
      onReload()
    } catch (err) {
      setError(apiError(err))
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="mt-3 border-t border-gray-100 pt-3">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">
        Commentaires ({progress.comments?.length || 0})
      </p>
      {progress.comments?.length > 0 && (
        <ul className="mb-3 space-y-2">
          {progress.comments.map((c) => (
            <li key={c.id} className="rounded-lg bg-gray-50 p-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-800">{c.supervisor?.name || 'Superviseur'}</span>
                <span className="text-xs text-gray-400">{formatDate(c.created_at, true)}</span>
              </div>
              <p className="mt-1 text-sm text-gray-600">{c.content}</p>
            </li>
          ))}
        </ul>
      )}
      {canComment && (
        <form onSubmit={send} className="flex items-start gap-2">
          <input
            className="input"
            placeholder="Ajouter un commentaire…"
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
          <button className="btn btn-primary shrink-0" disabled={sending || !content.trim()}>
            {sending ? <Spinner /> : <Send size={16} />}
          </button>
        </form>
      )}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  )
}

function ProgressCard({ progress, canComment, canDelete, onReload, onDelete }) {
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h4 className="font-semibold text-gray-900">{progress.title}</h4>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-gray-400">
            <UserCircle2 size={14} /> {progress.student?.name || 'Étudiant'} · {formatDate(progress.created_at, true)}
          </p>
        </div>
        {canDelete && (
          <button
            className="btn btn-ghost p-1.5 text-ram-red hover:bg-red-50"
            onClick={() => onDelete(progress)}
            aria-label="Supprimer"
          >
            <Trash2 size={16} />
          </button>
        )}
      </div>

      {progress.description && <p className="mt-3 whitespace-pre-line text-sm text-gray-600">{progress.description}</p>}

      <div className="mt-3 flex flex-wrap gap-2">
        {progress.figma_link && (
          <a href={progress.figma_link} target="_blank" rel="noreferrer" className="btn btn-outline px-3 py-1.5 text-xs">
            <ExternalLink size={14} /> Lien Figma
          </a>
        )}
        {progress.file_url && (
          <a href={progress.file_url} target="_blank" rel="noreferrer" className="btn btn-outline px-3 py-1.5 text-xs">
            <Download size={14} /> {progress.file_name || 'Télécharger'}
          </a>
        )}
      </div>

      <CommentThread progress={progress} canComment={canComment} onReload={onReload} />
    </div>
  )
}

export default function ProjectDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, role } = useAuth()
  const [project, setProject] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editOpen, setEditOpen] = useState(false)
  const [progressOpen, setProgressOpen] = useState(false)
  const [deleteProject, setDeleteProject] = useState(false)
  const [deletingProgress, setDeletingProgress] = useState(null)
  const [actionLoading, setActionLoading] = useState(false)

  const load = () => {
    projectsApi
      .get(id)
      .then((p) => {
        setProject(p)
        setError('')
      })
      .catch((e) => setError(apiError(e, 'Projet introuvable ou accès refusé.')))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    setLoading(true)
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  if (loading) return <Spinner className="py-24" label="Chargement du projet…" />
  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
        {error} · <Link to="/projects" className="font-medium underline">Retour aux projets</Link>
      </div>
    )
  }
  if (!project) return null

  const isManager = role === ROLES.ADMIN || (role === ROLES.SUPERVISOR && project.supervisor?.id === user?.id)
  const isAssignedStudent = role === ROLES.STUDENT && project.students?.some((s) => s.id === user?.id)
  const canComment = role === ROLES.ADMIN || (role === ROLES.SUPERVISOR && project.supervisor?.id === user?.id)

  const handleDeleteProject = async () => {
    setActionLoading(true)
    try {
      await projectsApi.remove(project.id)
      navigate('/projects', { replace: true })
    } catch (e) {
      setError(apiError(e))
      setActionLoading(false)
    }
  }

  const handleDeleteProgress = async () => {
    if (!deletingProgress) return
    setActionLoading(true)
    try {
      await progressApi.remove(deletingProgress.id)
      setDeletingProgress(null)
      load()
    } catch (e) {
      setError(apiError(e))
    } finally {
      setActionLoading(false)
    }
  }

  return (
    <>
      <Link to="/projects" className="mb-4 inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-ram-red">
        <ArrowLeft size={16} /> Retour aux projets
      </Link>

      {/* Header card */}
      <div className="card p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-900">{project.title}</h1>
              <StatusBadge status={project.status} />
            </div>
            <p className="mt-2 max-w-2xl text-sm text-gray-600">{project.description || 'Aucune description.'}</p>
            <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-sm text-gray-500">
              <span className="flex items-center gap-1.5">
                <CalendarDays size={15} /> {formatDate(project.start_date)} → {formatDate(project.end_date)}
              </span>
              {project.supervisor && (
                <span className="flex items-center gap-1.5">
                  <UserCircle2 size={15} /> Superviseur : {project.supervisor.name}
                </span>
              )}
            </div>
          </div>
          {isManager && (
            <div className="flex shrink-0 gap-2">
              <button className="btn btn-outline" onClick={() => setEditOpen(true)}>
                <Pencil size={16} /> Modifier
              </button>
              <button className="btn btn-ghost text-ram-red hover:bg-red-50" onClick={() => setDeleteProject(true)}>
                <Trash2 size={16} />
              </button>
            </div>
          )}
        </div>

        {/* Assigned students */}
        <div className="mt-5 border-t border-gray-100 pt-4">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">
            Étudiants assignés ({project.students?.length || 0})
          </p>
          {project.students?.length ? (
            <div className="flex flex-wrap gap-2">
              {project.students.map((s) => (
                <span key={s.id} className="badge bg-teal-50 text-teal-700">
                  <UserCircle2 size={14} className="mr-1" /> {s.name}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-400">Aucun étudiant assigné.</p>
          )}
        </div>
      </div>

      {/* Progress section */}
      <div className="mt-6 flex items-center justify-between">
        <h2 className="text-lg font-bold text-gray-900">
          Progressions <span className="text-gray-400">({project.progress?.length || 0})</span>
        </h2>
        {isAssignedStudent && (
          <button className="btn btn-primary" onClick={() => setProgressOpen(true)}>
            <Plus size={18} /> Ajouter une progression
          </button>
        )}
      </div>

      <div className="mt-4 space-y-4">
        {project.progress?.length ? (
          project.progress.map((p) => (
            <ProgressCard
              key={p.id}
              progress={p}
              canComment={canComment}
              canDelete={role === ROLES.ADMIN || (role === ROLES.STUDENT && p.student?.id === user?.id)}
              onReload={load}
              onDelete={setDeletingProgress}
            />
          ))
        ) : (
          <EmptyState
            icon={isAssignedStudent ? MessageSquarePlus : Send}
            title="Aucune progression"
            description={
              isAssignedStudent
                ? 'Soumettez votre première progression pour ce projet.'
                : 'Aucune progression n’a encore été soumise.'
            }
          />
        )}
      </div>

      {/* Modals */}
      <ProjectFormModal open={editOpen} onClose={() => setEditOpen(false)} project={project} onSaved={load} />
      <ProgressFormModal open={progressOpen} onClose={() => setProgressOpen(false)} projectId={project.id} onSaved={load} />

      <ConfirmDialog
        open={deleteProject}
        onClose={() => setDeleteProject(false)}
        onConfirm={handleDeleteProject}
        loading={actionLoading}
        title="Supprimer le projet"
        message={`Supprimer « ${project.title} » et toutes ses progressions ?`}
      />
      <ConfirmDialog
        open={!!deletingProgress}
        onClose={() => setDeletingProgress(null)}
        onConfirm={handleDeleteProgress}
        loading={actionLoading}
        title="Supprimer la progression"
        message={`Supprimer la progression « ${deletingProgress?.title} » ?`}
      />
    </>
  )
}
