import { Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Logo({ to = '/', light = false }) {
  return (
    <Link to={to} className="flex items-center gap-2">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-700 text-white">
        <Trash2 size={17} />
      </span>
      <span className={`text-base font-bold tracking-wide ${light ? 'text-white' : 'text-brand-800'}`}>CHAKACHAK</span>
    </Link>
  )
}
