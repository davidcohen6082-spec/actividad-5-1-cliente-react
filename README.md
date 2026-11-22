# admin-client · Actividad 5.2 (Autenticación con token Sanctum y sesiones)

Cliente frontend **independiente** (React 18 + Vite + Axios) del módulo administrativo de la API RESTful de Laravel del proyecto *Sistema de Gestión para Bancos de Ropa y Artículos de Segunda Mano*.

- **5.1:** consumo de datos e imágenes (listado y detalle).
- **5.2 (esta versión):** inicio de sesión con token **Bearer de Sanctum**, sesión en `sessionStorage`, **interceptores de Axios**, **guardias de ruta**, manejo de **401/403** y **logout** con revocación del token.

## Requisitos
- Node.js 18 o superior
- API de Laravel (rama `actividad-5.2`) en `http://localhost:8000`, con `auth:sanctum` **re-habilitado**

## Puesta en marcha
```bash
# 1) Backend (carpeta del proyecto Laravel)
php artisan migrate --seed
php artisan serve                 # http://localhost:8000

# 2) Cliente (esta carpeta)
npm install
copy .env.example .env            # (cp en Linux/Mac)
npm run dev                       # http://localhost:5173
```

### Cuentas de prueba (sembradas por AdministradorSeeder)
| Usuario | Contraseña | Nivel | Estado |
|---|---|---|---|
| `admin` | `admin1234` | 3 | activo |
| `nivel2` | `nivel2123` | 2 | activo |
| `nivel1` | `nivel1123` | 1 | activo |
| `inactivo` | `inactivo1234` | 1 | deshabilitada (403 al entrar) |

> Los administradores del backend se identifican por **usuario** (la tabla no tiene correo), por eso el formulario pide *Usuario* y *Contraseña*.

## Flujo de seguridad
```
Login (POST /admin/login) -> sessionStorage {admin_token, admin_usuario}
   -> Interceptor de petición: Authorization: Bearer <token> en cada llamada
   -> Route Guard (RutaProtegida): sin token -> /login
   -> Interceptor de respuesta: 401/403 -> limpia sesión + mensaje + /login
   -> Logout (POST /admin/logout) -> token revocado en Laravel + sessionStorage vacío + /login
```

## Estructura
```
src/
  services/
    http.js            # instancia de Axios (baseURL, timeout) + instalación de interceptores
    interceptores.js   # Bearer automático y manejo de 401/403 (puro, probado)
    sesion.js          # sessionStorage: token, perfil y mensajes (puro, probado)
    authApi.js         # login() y logout()
    errores.js         # ApiError y normalizarError() (puro, probado)
    recursosApi.js     # getRecursos(), getRecursoById()
    mapeo.js           # JSON de Laravel -> modelo de la interfaz
  context/AuthContext.jsx   # estado de sesión + iniciarSesion / cerrarSesion
  components/RutaProtegida.jsx   # guardia: solo con sesión activa
  components/RutaPublica.jsx     # /login: si ya hay sesión, va al tablero
  pages/LoginPage.jsx   # formulario de acceso
  pages/CatalogoPage.jsx, DetallePage.jsx
```

## Pruebas de la lógica pura
```bash
npm test
```
