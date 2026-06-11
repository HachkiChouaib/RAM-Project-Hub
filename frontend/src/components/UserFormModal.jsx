import { useEffect, useState } from 'react'
import { usersApi } from '../api'
import { apiError, ROLES } from '../utils/constants'
import Modal from './Modal'
import Spinner from './Spinner'

export default function UserFormModal({ open, onClose, user, onSaved }) {
  const isEdit = !!user
  const [form, setForm] = useState({ name: '', email: '', password: '', role: ROLES.STUDENT })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!open) return
    setError('')
    setForm({
      name: user?.name || '',
      email: user?.email || '',
      password: '',
      role: user?.role || ROLES.STUDENT,
    })
  }, [open, user])

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    setSaving(true)
    try {
      if (isEdit) {
        const payload = { name: form.name, email: form.email, role: form.role }
        if (form.password) payload.password = form.password
        await usersApi.update(user.id, payload)
      } else {
        await usersApi.create(form)
      }
      onSaved?.()
      onClose()
    } catch (err) {
      setError(apiError(err, "Impossible d'enregistrer l'utilisateur."))
    } finally {
      setSaving(false)
    }
  }

  // Admin accounts can't be downgraded through this form.
  const roleOptions = user?.role === ROLES.ADMIN
    ? [{ value: ROLES.ADMIN, label: 'Administrateur' }]
    : [
        { value: ROLES.SUPERVISOR, label: 'Superviseur' },
        { value: ROLES.STUDENT, label: 'Étudiant' },
      ]

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? "Modifier l'utilisateur" : 'Nouvel utilisateur'}
      footer={
        <>
          <button className="btn btn-outline" onClick={onClose} disabled={saving}>Annuler</button>
          <button type="submit" form="user-form" className="btn btn-primary" disabled={saving}>
            {saving ? <Spinner /> : isEdit ? 'Enregistrer' : 'Créer'}
          </button>
        </>
      }
    >
      <form id="user-form" onSubmit={submit} className="space-y-4">
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
        )}
        <div>
          <label className="label">Nom complet *</label>
          <input className="input" value={form.name} onChange={set('name')} required maxLength={255} />
        </div>
        <div>
          <label className="label">Adresse e-mail *</label>
          <input type="email" className="input" value={form.email} onChange={set('email')} required />
        </div>
        <div>
          <label className="label">
            Mot de passe {isEdit ? '(laisser vide pour conserver)' : '*'}
          </label>
          <input
            type="password"
            className="input"
            value={form.password}
            onChange={set('password')}
            required={!isEdit}
            minLength={8}
            placeholder="Min. 8 caractères"
          />
        </div>
        <div>
          <label className="label">Rôle *</label>
          <select
            className="input"
            value={form.role}
            onChange={set('role')}
            disabled={user?.role === ROLES.ADMIN}
          >
            {roleOptions.map((r) => (
              <option key={r.value} value={r.value}>{r.label}</option>
            ))}
          </select>
        </div>
      </form>
    </Modal>
  )
}
