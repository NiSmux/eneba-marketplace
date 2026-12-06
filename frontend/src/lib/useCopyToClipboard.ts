import { useEffect, useState } from 'react'

/** copy(text) puts text on the clipboard; `copied` is true for ~2 seconds afterwards. */
export function useCopyToClipboard() {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timer)
  }, [copied])

  async function copy(text: string) {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
    } catch {
      setCopied(false) // clipboard blocked: the key is still selectable on screen
    }
  }

  return { copied, copy }
}
