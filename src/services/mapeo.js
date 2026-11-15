import { construirUrlImagen } from '../utils/imagen.js'

/** Transforma el JSON de Laravel en el modelo que usa la interfaz. */
export function mapRecurso(raw, apiUrl) {
  const imagenes = (Array.isArray(raw.imagenes) && raw.imagenes.length ? raw.imagenes : raw.imagen_url ? [raw.imagen_url] : [])
    .map((ruta) => construirUrlImagen(ruta, apiUrl))
    .filter(Boolean)

  return {
    id: raw.id,
    nombre: raw.nombre,
    descripcion: raw.descripcion ?? '',
    categoria: raw.categoria?.nombre ?? 'Sin categoría',
    condicion: raw.condicion,
    talla: raw.talla ?? '',
    precio: Number(raw.precio),
    stock: Number(raw.stock),
    activo: raw.activo !== false,
    estado: raw.estado ?? (raw.activo === false ? 'inactivo' : 'activo'),
    publicadoPor: raw.publicado_por ?? '',
    imagenes,
    imagenPrincipal: imagenes[0] ?? null,
    creadoEn: raw.creado_en ?? null,
    actualizadoEn: raw.actualizado_en ?? null,
  }
}
