export default function StatCard({ icon: Icon, label, value, accent = 'bg-ram-red' }) {
  return (
    <div className="card flex items-center gap-4 p-5">
      <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${accent} text-white`}>
        {Icon && <Icon size={22} />}
      </div>
      <div className="min-w-0">
        <p className="text-2xl font-bold leading-tight text-gray-900">{value}</p>
        <p className="truncate text-sm text-gray-500">{label}</p>
      </div>
    </div>
  )
}
