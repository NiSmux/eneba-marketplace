/**
 * Where to go after signing in. Only in-app paths are accepted: "//evil.com" or "https://evil.com"
 * in ?next= would turn the login page into an open redirect.
 */
export function safeNextPath(next: string | null): string {
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.startsWith('/\\')) return '/'
  return next
}
