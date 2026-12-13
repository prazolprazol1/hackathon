import { Loader2 } from 'lucide-react'

export default function Spinner({ label = 'Loading…', full = false }) {
  return (
    <div className={`flex items-center justify-center gap-2 text-sm text-gray-500 ${full ? 'min-h-screen' : 'py-10'}`}>
      <Loader2 size={18} className="animate-spin text-brand-600" /> {label}
    </div>
  )
}
