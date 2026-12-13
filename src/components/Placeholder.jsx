// Temporary page body used only during development until the stage that implements the page.
export default function Placeholder({ title, stage }) {
  return (
    <div>
      <h1 className="page-title">{title}</h1>
      <div className="card mt-6 text-sm text-gray-500">This section is being built in Stage {stage}.</div>
    </div>
  )
}
