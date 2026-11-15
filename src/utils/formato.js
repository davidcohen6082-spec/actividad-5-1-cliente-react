const moneda = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' })

export const formatoMoneda = (valor) => (Number.isFinite(Number(valor)) ? moneda.format(Number(valor)) : '—')

export function formatoFecha(iso) {
  if (!iso) return '—'
  const fecha = new Date(iso)
  return Number.isNaN(fecha.getTime())
    ? '—'
    : fecha.toLocaleString('es-MX', { dateStyle: 'medium', timeStyle: 'short' })
}
