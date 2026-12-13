import { useState } from 'react'
import { Sparkles, Loader2, Send, Recycle, Trash2, Info, Leaf } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import Alert from '../../components/Alert'
import PageHeader from '../../components/PageHeader'

const EXAMPLES = [
  'Where should vegetable peels go?',
  'Can plastic bottles be recycled?',
  'How should old batteries be handled?',
  'Is cardboard biodegradable?',
  'How should broken glass be handled?',
]

export default function Assistant() {
  const [question, setQuestion] = useState('')
  const [asked, setAsked] = useState('')
  const [answer, setAnswer] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const ask = async (q = question) => {
    q = q.trim()
    setError('')
    if (q.length < 3) return setError('Type a question about a waste item (at least 3 characters).')
    if (q.length > 300) return setError('Please keep your question under 300 characters.')
    setQuestion(q)
    setBusy(true)
    setAnswer(null)
    const { data, error } = await supabase.functions.invoke('waste-assistant', { body: { question: q } })
    setBusy(false)
    if (error) {
      // Edge Function errors carry a JSON body with a user-friendly message.
      let msg = 'Could not reach the AI assistant. Check your connection and try again.'
      try { msg = (await error.context.json()).error || msg } catch { /* network error: keep default */ }
      return setError(msg)
    }
    setAsked(q)
    setAnswer(data.answer)
  }

  const sections = answer?.is_waste_question && [
    { icon: Recycle, label: 'Suggested category', text: answer.category },
    { icon: Trash2, label: 'How to dispose of it', text: answer.disposal },
    { icon: Info, label: 'Why', text: answer.explanation },
    { icon: Leaf, label: 'Environmental benefit / precaution', text: answer.impact },
  ]

  return (
    <div className="max-w-2xl">
      <PageHeader title="CHAKACHAK AI" subtitle="Ask how to sort and dispose of a household waste item. Powered by Google Gemini." />
      <div className="card space-y-4">
        <form onSubmit={(e) => { e.preventDefault(); ask() }} className="flex flex-col gap-2 sm:flex-row">
          <input className="input flex-1" maxLength={300} placeholder="e.g. What do I do with old medicine strips?" aria-label="Your question"
            value={question} onChange={(e) => setQuestion(e.target.value)} disabled={busy} />
          <button className="btn-primary" disabled={busy}>
            {busy ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />} {busy ? 'Thinking…' : 'Ask'}
          </button>
        </form>
        <div className="flex flex-wrap gap-2">
          {EXAMPLES.map((q) => (
            <button key={q} disabled={busy} onClick={() => ask(q)}
              className="rounded-full border border-gray-200 px-3 py-1 text-xs text-gray-600 hover:border-brand-300 hover:bg-brand-50 hover:text-brand-800 disabled:opacity-50">
              {q}
            </button>
          ))}
        </div>
        <Alert>{error}</Alert>
      </div>

      {answer && (
        <div className="card mt-4">
          <p className="flex items-center gap-2 text-sm text-gray-500"><Sparkles size={16} className="text-brand-600" /> {asked}</p>
          {sections ? (
            <dl className="mt-4 space-y-4">
              {sections.map(({ icon: Icon, label, text }) => (
                <div key={label} className="flex gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700"><Icon size={16} /></div>
                  <div><dt className="text-xs font-medium uppercase tracking-wide text-gray-500">{label}</dt><dd className="mt-0.5 text-sm text-gray-800">{text}</dd></div>
                </div>
              ))}
            </dl>
          ) : (
            <p className="mt-3 text-sm text-gray-700">{answer.explanation || 'I can only help with questions about sorting and disposing of waste.'}</p>
          )}
          <p className="mt-5 border-t border-gray-100 pt-3 text-xs text-gray-500">
            AI-generated guidance — it may contain mistakes. Local disposal practices and facilities vary; follow your municipality's instructions.
          </p>
        </div>
      )}
    </div>
  )
}
