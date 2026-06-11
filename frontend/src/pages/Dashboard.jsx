import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'
import {
  FolderKanban,
  GraduationCap,
  MessageSquare,
  Send,
  UserCheck,
  Users,
} from 'lucide-react'
import { dashboardApi } from '../api'
import { useAuth } from '../context/AuthContext'
import { apiError, formatDate, STATUS_LABELS } from '../utils/constants'
import { ROLE_LABELS } from '../utils/constants'
import PageHeader from '../components/PageHeader'
import StatCard from '../components/StatCard'
import { StatusBadge } from '../components/Badges'
import Spinner from '../components/Spinner'
import EmptyState from '../components/EmptyState'

const STATUS_COLORS = {
  pending: '#f59e0b',
  in_progress: '#3b82f6',
  completed: '#10b981',
  cancelled: '#9ca3af',
}

function StatusChart({ data }) {
  const chartData = Object.entries(data)
    .map(([status, value]) => ({ name: STATUS_LABELS[status] || status, status, value }))
    .filter((d) => d.value > 0)

  if (chartData.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-gray-400">
        Aucun projet à afficher
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie data={chartData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={3}>
          {chartData.map((entry) => (
            <Cell key={entry.status} fill={STATUS_COLORS[entry.status] || '#c8102e'} />
          ))}
        </Pie>
        <Tooltip />
        <Legend verticalAlign="bottom" height={36} />
      </PieChart>
    </ResponsiveContainer>
  )
}

function AdminDashboard({ data }) {
  const s = data.stats
  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={FolderKanban} label="Projets" value={s.total_projects} accent="bg-ram-red" />
        <StatCard icon={GraduationCap} label="Étudiants" value={s.total_students} accent="bg-teal-500" />
        <StatCard icon={UserCheck} label="Superviseurs" value={s.total_supervisors} accent="bg-indigo-500" />
        <StatCard icon={Send} label="Progressions" value={s.total_progress} accent="bg-amber-500" />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-1">
          <h3 className="mb-2 font-semibold text-gray-900">Projets par statut</h3>
          <StatusChart data={data.projects_by_status} />
        </div>

        <div className="card p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold text-gray-900">Projets récents</h3>
            <Link to="/projects" className="text-sm font-medium text-ram-red hover:underline">
              Tout voir
            </Link>
          </div>
          <RecentProjects projects={data.recent_projects} />
        </div>
      </div>
    </>
  )
}

function RecentProjects({ projects }) {
  if (!projects?.length) {
    return <EmptyState icon={FolderKanban} title="Aucun projet" description="Les projets créés apparaîtront ici." />
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-100 text-left text-xs uppercase tracking-wide text-gray-400">
            <th className="pb-2 pr-3 font-medium">Projet</th>
            <th className="pb-2 pr-3 font-medium">Superviseur</th>
            <th className="pb-2 pr-3 font-medium">Statut</th>
            <th className="pb-2 font-medium">Étudiants</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {projects.map((p) => (
            <tr key={p.id} className="hover:bg-gray-50">
              <td className="py-2.5 pr-3">
                <Link to={`/projects/${p.id}`} className="font-medium text-gray-900 hover:text-ram-red">
                  {p.title}
                </Link>
              </td>
              <td className="py-2.5 pr-3 text-gray-500">{p.supervisor?.name || '—'}</td>
              <td className="py-2.5 pr-3"><StatusBadge status={p.status} /></td>
              <td className="py-2.5 text-gray-500">{p.students_count ?? 0}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function SupervisorDashboard({ data }) {
  const s = data.stats
  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard icon={FolderKanban} label="Projets supervisés" value={s.supervised_projects} accent="bg-ram-red" />
        <StatCard icon={Users} label="Étudiants assignés" value={s.assigned_students} accent="bg-teal-500" />
        <StatCard icon={Send} label="Progressions reçues" value={s.total_progress} accent="bg-amber-500" />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-1">
          <h3 className="mb-2 font-semibold text-gray-900">Mes projets par statut</h3>
          <StatusChart data={data.projects_by_status} />
        </div>
        <div className="card p-5 lg:col-span-2">
          <h3 className="mb-4 font-semibold text-gray-900">Dernières progressions</h3>
          <ProgressList items={data.recent_progress} />
        </div>
      </div>
    </>
  )
}

function ProgressList({ items }) {
  if (!items?.length) {
    return <EmptyState icon={Send} title="Aucune progression" description="Les progressions soumises s'afficheront ici." />
  }
  return (
    <ul className="divide-y divide-gray-50">
      {items.map((p) => (
        <li key={p.id} className="flex items-center justify-between py-3">
          <div className="min-w-0">
            <Link to={`/projects/${p.project_id}`} className="block truncate font-medium text-gray-900 hover:text-ram-red">
              {p.title}
            </Link>
            <p className="truncate text-xs text-gray-500">
              {p.student?.name} · {p.project?.title}
            </p>
          </div>
          <span className="ml-3 shrink-0 text-xs text-gray-400">{formatDate(p.created_at)}</span>
        </li>
      ))}
    </ul>
  )
}

function StudentDashboard({ data }) {
  const s = data.stats
  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard icon={FolderKanban} label="Projets assignés" value={s.assigned_projects} accent="bg-ram-red" />
        <StatCard icon={Send} label="Progressions envoyées" value={s.submitted_progress} accent="bg-teal-500" />
        <StatCard icon={MessageSquare} label="Commentaires reçus" value={s.received_comments} accent="bg-indigo-500" />
      </div>

      <div className="mt-6 card p-5">
        <h3 className="mb-4 font-semibold text-gray-900">Derniers commentaires reçus</h3>
        {data.recent_comments?.length ? (
          <ul className="space-y-3">
            {data.recent_comments.map((c) => (
              <li key={c.id} className="rounded-lg border border-gray-100 bg-gray-50 p-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-gray-900">{c.supervisor?.name || 'Superviseur'}</p>
                  <span className="text-xs text-gray-400">{formatDate(c.created_at)}</span>
                </div>
                <p className="mt-1 text-sm text-gray-600">{c.content}</p>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState icon={MessageSquare} title="Aucun commentaire" description="Les retours de vos superviseurs apparaîtront ici." />
        )}
      </div>
    </>
  )
}

export default function Dashboard() {
  const { user, role } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    dashboardApi
      .get()
      .then((d) => active && setData(d))
      .catch((e) => active && setError(apiError(e)))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [])

  return (
    <>
      <PageHeader
        title={`Bonjour, ${user?.name?.split(' ')[0]} 👋`}
        subtitle={`Espace ${ROLE_LABELS[role] || ''} · Voici un aperçu de votre activité.`}
      />

      {loading && <Spinner className="py-20" label="Chargement du tableau de bord…" />}
      {error && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      {!loading && data && (
        <>
          {role === 'ADMIN' && <AdminDashboard data={data} />}
          {role === 'SUPERVISOR' && <SupervisorDashboard data={data} />}
          {role === 'STUDENT' && <StudentDashboard data={data} />}
        </>
      )}
    </>
  )
}
