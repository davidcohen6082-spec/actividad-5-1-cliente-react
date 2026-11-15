export default function Spinner({ texto = 'Cargando…' }) {
  return (
    <div className="estado" role="status" aria-live="polite">
      <div className="spinner" />
      <p>{texto}</p>
    </div>
  )
}
