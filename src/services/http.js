import axios from 'axios'
import { instalarInterceptores } from './interceptores.js'
import { sesion } from './sesion.js'

export const API_URL = (import.meta.env?.VITE_API_URL ?? 'http://localhost:8000/api/v1/admin').replace(/\/+$/, '')

// Única instancia de Axios de toda la aplicación: URL base, tiempo máximo y cabecera Accept.
export const http = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: { Accept: 'application/json' },
})

// La aplicación (AuthProvider) registra aquí qué hacer cuando el interceptor detecta 401/403.
let alExpirarSesion = () => {}
export const registrarAlExpirar = (fn) => {
  alExpirarSesion = fn ?? (() => {})
}

instalarInterceptores(http, { sesion, alExpirar: (estado) => alExpirarSesion(estado) })
