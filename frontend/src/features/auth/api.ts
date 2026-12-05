import { apiGet, apiPost } from '../../lib/api'

export interface User {
  id: number
  name: string
  email: string
}

interface AuthResponse {
  token: string
  user: User
}

export const registerRequest = (input: { name: string; email: string; password: string }) =>
  apiPost<AuthResponse>('/auth/register', input)

export const loginRequest = (input: { email: string; password: string }) => apiPost<AuthResponse>('/auth/login', input)

export const logoutRequest = () => apiPost<{ message: string }>('/auth/logout')

export async function fetchMe(signal?: AbortSignal): Promise<User> {
  return (await apiGet<{ data: User }>('/auth/me', undefined, signal)).data
}
