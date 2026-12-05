import { Navigate, useNavigate, useSearchParams } from 'react-router'
import { AuthForm } from '../components/auth/AuthForm'
import { useAuth, useRegister } from '../features/auth/hooks'
import { safeNextPath } from '../lib/safeNextPath'
import { useDocumentTitle } from '../lib/useDocumentTitle'

export function RegisterPage() {
  useDocumentTitle('Create account | Eneba')
  const [params] = useSearchParams()
  const next = safeNextPath(params.get('next'))
  const navigate = useNavigate()
  const { isSignedIn } = useAuth()
  const register = useRegister()

  if (isSignedIn) return <Navigate to={next} replace />

  return (
    <AuthForm
      title="Create an account"
      submitLabel="Create account"
      fields={[
        { name: 'name', label: 'Name', type: 'text', autoComplete: 'name' },
        { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
        { name: 'password', label: 'Password (at least 8 characters)', type: 'password', autoComplete: 'new-password' },
      ]}
      pending={register.isPending}
      error={register.error}
      onSubmit={(values) =>
        register.mutate(
          { name: values.name, email: values.email, password: values.password },
          { onSuccess: () => void navigate(next, { replace: true }) },
        )
      }
      footer={{ text: 'Already have an account?', linkLabel: 'Sign in', to: `/login${params.get('next') ? `?next=${encodeURIComponent(next)}` : ''}` }}
    />
  )
}
