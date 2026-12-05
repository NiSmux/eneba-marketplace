import { useMutation, useQuery } from '@tanstack/react-query'
import { useSyncExternalStore } from 'react'
import { clearToken, getToken, setToken, subscribeToken } from '../../lib/authToken'
import { queryClient } from '../../lib/queryClient'
import { fetchMe, loginRequest, logoutRequest, registerRequest } from './api'
import type { User } from './api'

const ME_KEY = ['me'] as const

/** Who is signed in. `user` is undefined while the token is being checked (isLoading) or when signed out. */
export function useAuth() {
  const token = useSyncExternalStore(subscribeToken, getToken, () => null)

  const me = useQuery({
    queryKey: [...ME_KEY, token],
    queryFn: ({ signal }) => fetchMe(signal),
    enabled: token !== null,
    staleTime: 5 * 60_000,
    // A bad token is cleared by the API layer; a network blip shouldn't sign anyone out.
    retry: false,
  })

  return {
    isSignedIn: token !== null,
    /** True while a stored token is still being verified (first paint after a refresh). */
    isChecking: token !== null && me.isPending,
    user: token !== null ? me.data : undefined,
  }
}

/** After a successful sign-in/up: keep the token and seed the user so the header updates instantly. */
function startSession(token: string, user: User) {
  setToken(token)
  queryClient.setQueryData([...ME_KEY, token], user)
}

export const useLogin = () =>
  useMutation({
    mutationFn: loginRequest,
    onSuccess: ({ token, user }) => startSession(token, user),
  })

export const useRegister = () =>
  useMutation({
    mutationFn: registerRequest,
    onSuccess: ({ token, user }) => startSession(token, user),
  })

export function signOut() {
  // Revoke on the server (best effort), but sign out locally no matter what.
  void logoutRequest().catch(() => undefined)
  clearToken()
  // Nothing fetched for the previous user (orders, ...) may be shown to the next one.
  queryClient.removeQueries({ predicate: (q) => q.queryKey[0] === 'me' || q.queryKey[0] === 'orders' })
}
