export default function Paginacion({ meta, onCambiar, deshabilitado }) {
  if (!meta || meta.last_page <= 1) return null

  return (
    <nav className="paginacion" aria-label="Paginación">
      <button type="button" className="boton secundario" disabled={deshabilitado || meta.current_page <= 1} onClick={() => onCambiar(meta.current_page - 1)}>
        ← Anterior
      </button>
      <span>
        Página {meta.current_page} de {meta.last_page}
      </span>
      <button type="button" className="boton secundario" disabled={deshabilitado || meta.current_page >= meta.last_page} onClick={() => onCambiar(meta.current_page + 1)}>
        Siguiente →
      </button>
    </nav>
  )
}
