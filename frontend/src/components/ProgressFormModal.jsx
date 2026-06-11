import { useEffect, useRef, useState } from 'react'
import { Paperclip } from 'lucide-react'
import { progressApi } from '../api'
import { apiError } from '../utils/constants'
import Modal from './Modal'
import Spinner from './Spinner'

export default function ProgressFormModal({ open, onClose, projectId, onSaved }) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [figma, setFigma] = useState('')
  const [file, setFile] = useState(null)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const fileRef = useRef(null)

  useEffect(() => {
    if (open) {
      setTitle('')
      setDescription('')
      setFigma('')
      setFile(null)
      setError('')
      if (fileRef.current) fileRef.current.value = ''
    }
  }, [open])

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setSaving(true)
    const fd = new FormData()
    fd.append('project_id', projectId)
    fd.append('title', title)
    if (description) fd.append('description', description)
    if (figma) fd.append('figma_link', figma)
    if (file) fd.append('file', file)
    try {
      const saved = await progressApi.create(fd)
      onSaved?.(saved)
      onClose()
    } catch (err) {
      setError(apiError(err, "Impossible d'enregistrer la progression."))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Nouvelle progression"
      footer={
        <>
          <button className="btn btn-outline" onClick={onClose} disabled={saving}>Annuler</button>
          <button type="submit" form="progress-form" className="btn btn-primary" disabled={saving}>
            {saving ? <Spinner /> : 'Soumettre'}
          </button>
        </>
      }
    >
      <form id="progress-form" onSubmit={submit} className="space-y-4">
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
        )}
        <div>
          <label className="label">Titre *</label>
          <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={255} />
        </div>
        <div>
          <label className="label">Description</label>
          <textarea className="input min-h-24" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <div>
          <label className="label">Lien Figma</label>
          <input
            type="url"
            className="input"
            placeholder="https://www.figma.com/file/…"
            value={figma}
            onChange={(e) => setFigma(e.target.value)}
          />
        </div>
        <div>
          <label className="label">Fichier joint</label>
          <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-gray-300 px-3 py-2.5 text-sm text-gray-500 hover:border-ram-red hover:text-ram-red">
            <Paperclip size={16} />
            {file ? file.name : 'Choisir un fichier (PDF, image, doc… max 10 Mo)'}
            <input
              ref={fileRef}
              type="file"
              className="hidden"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
          </label>
        </div>
      </form>
    </Modal>
  )
}
