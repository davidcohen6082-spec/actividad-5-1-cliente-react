# admin-client · Actividad 5.1 (Versión 1: datos e imágenes)

Cliente frontend **independiente** (React 18 + Vite + Axios) que consume el módulo administrativo de la API RESTful de Laravel del proyecto *Sistema de Gestión para Bancos de Ropa y Artículos de Segunda Mano*.

## Requisitos
- Node.js 18 o superior
- La API de Laravel en la rama `actividad-5.1` (consulta de recursos sin token, CORS habilitado) corriendo en `http://localhost:8000`

## Puesta en marcha
```bash
# 1) Backend (carpeta del proyecto Laravel)
php artisan migrate --seed
php artisan storage:link
php artisan serve                 # http://localhost:8000

# 2) Cliente (esta carpeta)
npm install
copy .env.example .env            # (cp en Linux/Mac) URL base de la API
npm run dev                       # http://localhost:5173
```

## Estructura
```
src/
  services/recursosApi.js   # Capa HttpClient (Axios): getRecursos(), getRecursoById(), errores y mapeo
  utils/imagen.js           # construirUrlImagen() y PLACEHOLDER
  utils/formato.js          # moneda y fechas
  components/               # Spinner, EstadoError, ImagenConFallback, RecursoCard, Paginacion
  pages/CatalogoPage.jsx    # Tablero (lista en tarjetas, filtros, paginación, estados)
  pages/DetallePage.jsx     # Detalle con imagen ampliable y galería
```

## Qué demuestra
- Peticiones asíncronas con Axios (`GET /api/v1/admin/recursos` y `/recursos/{id}`).
- Estados de **carga** (spinner), **vacío**, **error de red / timeout / 404 / 500** con botón *Reintentar*.
- Imágenes con URL absoluta hacia `storage/` y **placeholder** si la imagen falla.
- Navegación lista → detalle (React Router) con imagen ampliada.

## Pruebas de la lógica pura
```bash
npm test
```
