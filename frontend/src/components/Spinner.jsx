export default function Spinner({ className = '', label }) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`}>
      <span className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-ram-red border-t-transparent" />
      {label && <span className="text-sm text-gray-500">{label}</span>}
    </div>
  )
}

export function FullPageSpinner({ label = 'Chargement…' }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <Spinner label={label} />
    </div>
  )
}
