import { Navigate, useNavigate, useSearchParams } from 'react-router'
import { AuthForm } from '../components/auth/AuthForm'
import { useAuth, useLogin } from '../features/auth/hooks'
import { safeNextPath } from '../lib/safeNextPath'
import { useDocumentTitle } from '../lib/useDocumentTitle'

export function LoginPage() {
  useDocumentTitle('Sign in | Eneba')
  const [params] = useSearchParams()
  const next = safeNextPath(params.get('next'))
  const navigate = useNavigate()
  const { isSignedIn } = useAuth()
  const login = useLogin()

  // Already signed in (or just signed in): go where the visitor was heading.
  if (isSignedIn) return <Navigate to={next} replace />

  return (
    <AuthForm
      title="Sign in"
      submitLabel="Sign in"
      fields={[
        { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
        { name: 'password', label: 'Password', type: 'password', autoComplete: 'current-password' },
      ]}
      pending={login.isPending}
      error={login.error}
      onSubmit={(values) =>
        login.mutate({ email: values.email, password: values.password }, { onSuccess: () => void navigate(next, { replace: true }) })
      }
      footer={{ text: 'New here?', linkLabel: 'Create an account', to: `/register${params.get('next') ? `?next=${encodeURIComponent(next)}` : ''}` }}
    />
  )
}
