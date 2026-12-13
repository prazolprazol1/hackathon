// Human labels for database enum values + date helpers. Keep in sync with the migration CHECK constraints.
export const CATEGORIES = {
  overflowing_dustbin: 'Overflowing dustbin',
  illegal_dumping: 'Illegal dumping',
  uncollected_waste: 'Uncollected waste',
  public_area_pollution: 'Public area pollution',
  other: 'Other',
}

export const STATUSES = {
  submitted: 'Submitted',
  under_review: 'Under Review',
  in_progress: 'In Progress',
  resolved: 'Resolved',
  rejected: 'Rejected',
}

export const WASTE_TYPES = {
  general: 'General waste',
  organic: 'Organic / biodegradable',
  recyclable: 'Recyclable',
  hazardous: 'Hazardous',
  mixed: 'Mixed waste',
}

export const BIN_STATUSES = {
  operational: 'Operational',
  full: 'Full',
  damaged: 'Damaged',
  out_of_service: 'Out of service',
}

export const today = () => new Date().toLocaleDateString('en-CA') // YYYY-MM-DD in local time

export const fmtDate = (d) =>
  d ? new Date(d.length === 10 ? d + 'T00:00:00' : d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : ''

export const fmtDateTime = (d) =>
  d ? new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : ''

export const fmtTime = (t) => {
  if (!t) return ''
  const [h, m] = t.split(':').map(Number)
  return new Date(2000, 0, 1, h, m).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
}
