import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { FolderKanban, LayoutDashboard, LogOut, Menu, Users } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { ROLES } from '../utils/constants'
import { RoleBadge } from './Badges'
import Logo from './Logo'

const NAV = [
  { to: '/dashboard', label: 'Tableau de bord', icon: LayoutDashboard, roles: ['ADMIN', 'SUPERVISOR', 'STUDENT'] },
  { to: '/projects', label: 'Projets', icon: FolderKanban, roles: ['ADMIN', 'SUPERVISOR', 'STUDENT'] },
  { to: '/users', label: 'Utilisateurs', icon: Users, roles: [ROLES.ADMIN] },
]

function Brand({ onNavigate }) {
  return (
    <Link
      to="/dashboard"
      onClick={onNavigate}
      className="block px-5 py-6 transition-opacity hover:opacity-90"
      title="Aller au tableau de bord"
    >
      <Logo white className="mx-auto h-16 w-auto" />
      <p className="mt-3 text-center text-[11px] font-semibold uppercase tracking-[0.25em] text-white/80">
        Project Hub
      </p>
    </Link>
  )
}

export default function Layout() {
  const { user, role, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const links = NAV.filter((item) => item.roles.includes(role))

  const handleLogout = async () => {
    await logout()
    navigate('/login', { replace: true })
  }

  const SidebarContent = (
    <div className="flex h-full flex-col bg-ram-ink">
      <Brand onNavigate={() => setOpen(false)} />
      <nav className="flex-1 space-y-1 px-3 py-2">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-ram-red text-white'
                  : 'text-white/70 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-white/10 p-3">
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-white/70 transition-colors hover:bg-white/10 hover:text-white"
        >
          <LogOut size={18} />
          Déconnexion
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="fixed inset-y-0 w-64">{SidebarContent}</div>
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-64">{SidebarContent}</div>
        </div>
      )}

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-gray-200 bg-white/90 px-4 backdrop-blur sm:px-6">
          <button
            className="btn btn-ghost p-2 lg:hidden"
            onClick={() => setOpen(true)}
            aria-label="Ouvrir le menu"
          >
            <Menu size={20} />
          </button>
          <div className="hidden lg:block" />
          <div className="flex items-center gap-3">
            <div className="text-right leading-tight">
              <p className="text-sm font-semibold text-gray-900">{user?.name}</p>
              <p className="text-xs text-gray-500">{user?.email}</p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-ram-red text-sm font-bold text-white">
              {user?.name?.charAt(0)?.toUpperCase()}
            </div>
            <span className="hidden sm:block">
              <RoleBadge role={role} />
            </span>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
