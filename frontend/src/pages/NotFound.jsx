import { Link } from 'react-router-dom'
import { Plane } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-6 text-center">
      <Plane size={40} className="-rotate-45 text-ram-red" />
      <h1 className="mt-4 text-5xl font-bold text-gray-900">404</h1>
      <p className="mt-2 text-gray-500">Cette page n’existe pas ou a été déplacée.</p>
      <Link to="/dashboard" className="btn btn-primary mt-6">Retour au tableau de bord</Link>
    </div>
  )
}
