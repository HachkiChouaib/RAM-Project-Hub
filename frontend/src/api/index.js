import client from './client'

// Laravel API Resources wrap payloads in { data: ... }. These helpers unwrap it.
const unwrap = (res) => (res.data?.data !== undefined ? res.data.data : res.data)

/* ------------------------------- Auth -------------------------------- */
export const authApi = {
  // Returns { access_token, token_type, expires_in, user }
  login: (email, password) =>
    client.post('/auth/login', { email, password }).then((r) => r.data),
  me: () => client.get('/auth/me').then(unwrap),
  logout: () => client.post('/auth/logout').then((r) => r.data),
}

/* ----------------------------- Dashboard ----------------------------- */
export const dashboardApi = {
  get: () => client.get('/dashboard').then((r) => r.data),
}

/* ------------------------------- Users ------------------------------- */
export const usersApi = {
  list: (role) => client.get('/users', { params: role ? { role } : {} }).then(unwrap),
  students: () => client.get('/students').then(unwrap),
  create: (payload) => client.post('/users', payload).then(unwrap),
  update: (id, payload) => client.put(`/users/${id}`, payload).then(unwrap),
  toggleActive: (id) => client.patch(`/users/${id}/toggle-active`).then(unwrap),
  remove: (id) => client.delete(`/users/${id}`).then((r) => r.data),
}

/* ------------------------------ Projects ----------------------------- */
export const projectsApi = {
  list: () => client.get('/projects').then(unwrap),
  get: (id) => client.get(`/projects/${id}`).then(unwrap),
  create: (payload) => client.post('/projects', payload).then(unwrap),
  update: (id, payload) => client.put(`/projects/${id}`, payload).then(unwrap),
  remove: (id) => client.delete(`/projects/${id}`).then((r) => r.data),
  assignStudents: (id, studentIds) =>
    client.post(`/projects/${id}/students`, { student_ids: studentIds }).then(unwrap),
}

/* ------------------------------ Progress ----------------------------- */
export const progressApi = {
  listForProject: (projectId) =>
    client.get('/progress', { params: { project_id: projectId } }).then(unwrap),
  mine: () => client.get('/progress').then(unwrap),
  get: (id) => client.get(`/progress/${id}`).then(unwrap),
  // payload is a FormData instance (file upload)
  create: (formData) =>
    client
      .post('/progress', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then(unwrap),
  remove: (id) => client.delete(`/progress/${id}`).then((r) => r.data),
}

/* ------------------------------ Comments ----------------------------- */
export const commentsApi = {
  listForProgress: (progressId) =>
    client.get('/comments', { params: { progress_id: progressId } }).then(unwrap),
  create: (progressId, content) =>
    client.post('/comments', { progress_id: progressId, content }).then(unwrap),
  remove: (id) => client.delete(`/comments/${id}`).then((r) => r.data),
}
