import { useEffect, useState } from 'react'
import { projectsApi, usersApi } from '../api'
import { apiError, PROJECT_STATUSES } from '../utils/constants'
import Modal from './Modal'
import Spinner from './Spinner'

const empty = {
  title: '',
  description: '',
  status: 'pending',
  start_date: '',
  end_date: '',
  student_ids: [],
}

export default function ProjectFormModal({ open, onClose, project, onSaved }) {
  const isEdit = !!project
  const [form, setForm] = useState(empty)
  const [students, setStudents] = useState([])
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!open) return
    setError('')
    setForm(
      project
        ? {
            title: project.title || '',
            description: project.description || '',
            status: project.status || 'pending',
            start_date: project.start_date || '',
            end_date: project.end_date || '',
            student_ids: (project.students || []).map((s) => s.id),
          }
        : empty,
    )
    usersApi.students().then(setStudents).catch(() => setStudents([]))
  }, [open, project])

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const toggleStudent = (id) =>
    setForm((f) => ({
      ...f,
      student_ids: f.student_ids.includes(id)
        ? f.student_ids.filter((x) => x !== id)
        : [...f.student_ids, id],
    }))

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setSaving(true)
    const payload = {
      title: form.title,
      description: form.description || null,
      status: form.status,
      start_date: form.start_date || null,
      end_date: form.end_date || null,
      student_ids: form.student_ids,
    }
    try {
      const saved = isEdit
        ? await projectsApi.update(project.id, payload)
        : await projectsApi.create(payload)
      onSaved?.(saved)
      onClose()
    } catch (err) {
      setError(apiError(err, "Impossible d'enregistrer le projet."))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Modifier le projet' : 'Nouveau projet'}
      size="lg"
      footer={
        <>
          <button type="button" className="btn btn-outline" onClick={onClose} disabled={saving}>
            Annuler
          </button>
          <button type="submit" form="project-form" className="btn btn-primary" disabled={saving}>
            {saving ? <Spinner /> : isEdit ? 'Enregistrer' : 'Créer le projet'}
          </button>
        </>
      }
    >
      <form id="project-form" onSubmit={submit} className="space-y-4">
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
        )}

        <div>
          <label className="label">Titre du projet *</label>
          <input className="input" value={form.title} onChange={set('title')} required maxLength={255} />
        </div>

        <div>
          <label className="label">Description</label>
          <textarea className="input min-h-24" value={form.description} onChange={set('description')} rows={3} />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="label">Statut</label>
            <select className="input" value={form.status} onChange={set('status')}>
              {PROJECT_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Date de début</label>
            <input type="date" className="input" value={form.start_date || ''} onChange={set('start_date')} />
          </div>
          <div>
            <label className="label">Date de fin</label>
            <input type="date" className="input" value={form.end_date || ''} onChange={set('end_date')} />
          </div>
        </div>

        <div>
          <label className="label">Étudiants assignés</label>
          {students.length === 0 ? (
            <p className="text-sm text-gray-400">Aucun étudiant actif disponible.</p>
          ) : (
            <div className="grid max-h-44 grid-cols-1 gap-1 overflow-y-auto rounded-lg border border-gray-200 p-2 sm:grid-cols-2">
              {students.map((s) => (
                <label
                  key={s.id}
                  className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-gray-50"
                >
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-gray-300 text-ram-red focus:ring-ram-red"
                    checked={form.student_ids.includes(s.id)}
                    onChange={() => toggleStudent(s.id)}
                  />
                  <span className="truncate">{s.name}</span>
                </label>
              ))}
            </div>
          )}
        </div>
      </form>
    </Modal>
  )
}
