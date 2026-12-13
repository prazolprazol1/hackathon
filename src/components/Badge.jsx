const tones = {
  gray: 'bg-gray-100 text-gray-700',
  blue: 'bg-sky-50 text-sky-700',
  amber: 'bg-amber-50 text-amber-700',
  green: 'bg-brand-50 text-brand-700',
  red: 'bg-red-50 text-red-700',
}

export const STATUS_TONE = { submitted: 'gray', under_review: 'blue', in_progress: 'amber', resolved: 'green', rejected: 'red' }
export const BIN_TONE = { operational: 'green', full: 'amber', damaged: 'red', out_of_service: 'gray' }

export default function Badge({ tone = 'gray', children }) {
  return <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ${tones[tone]}`}>{children}</span>
}
