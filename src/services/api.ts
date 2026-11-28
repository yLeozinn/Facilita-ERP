// URL base do backend. Posteriormente precisamos definir a VITE_API_URL no arquivo .env na raiz do projeto
// o fallback vazio usa o proxy do Vite (/api -> http://127.0.0.1:8080) em dev/preview.
export const API_URL: string =
  import.meta.env.VITE_API_URL ?? ''

export class SessaoExpiradaError extends Error {
  constructor() {
    super('Sessão expirada. Faça login novamente.')
    this.name = 'SessaoExpiradaError'
  }
}

export function encerrarSessao() {
  localStorage.removeItem('token')
  // fora do React Router (services), então redirecionamos pelo window
  window.location.replace('/login')
}

/**
 * fetch autenticado: injeta o Bearer token, define Content-Type quando há body
 * e, se não houver token ou o backend responder 401, encerra a sessão
 * e manda o usuário para /login.
 */
export async function apiFetch(path: string, options: RequestInit = {}): Promise<Response> {
  const token = localStorage.getItem('token')

  if (!token) {
    encerrarSessao()
    throw new SessaoExpiradaError()
  }

  const headers = new Headers(options.headers)
  headers.set('Authorization', `Bearer ${token}`)
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  const response = await fetch(`${API_URL}${path}`, { ...options, headers })

  if (response.status === 401) {
    encerrarSessao()
    throw new SessaoExpiradaError()
  }

  return response
}