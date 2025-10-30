export function usePBErrorMapping(setFieldError: (f: string, m: string) => void) {
  return function mapPocketBaseErrors(err: unknown): string | undefined {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const payload = (err as any)?.response?.data as { message?: string; data?: Record<string, { message?: string; code?: string }> } | undefined
    const data = payload?.data ?? {}
    const lower = (s?: string) => (s ?? '').toLowerCase()

    const friendly = (field: string, msg?: string, code?: string): string | undefined => {
      const m = lower(msg), c = lower(code)
      if (field === 'images' || field === 'files') {
        if (m.includes('max') || c.includes('max')) return field === 'images' ? 'You can upload up to 5 images.' : 'Too many files uploaded.'
        if (m.includes('mime') || m.includes('type')) return field === 'files' ? 'Only PDF files are allowed.' : 'Only image files are allowed.'
        if (m.includes('size') || m.includes('exceed')) return field === 'files' ? 'Each PDF must be ≤ 10MB.' : 'Each image must be ≤ 5MB.'
      }
      if (field === 'cover_image') {
        if (m.includes('mime') || m.includes('type')) return 'Cover must be an image.'
        if (m.includes('required')) return 'Cover image is required.'
        if (m.includes('size') || m.includes('exceed')) return 'Cover image must be ≤ 5MB.'
      }
      if (field === 'name' && m.includes('unique')) return 'This name is already used.'
      return msg
    }

    Object.entries(data).forEach(([k, v]) => {
      const nice = friendly(k, v?.message, v?.code)
      if (nice) setFieldError(k, nice)
    })

    const any = Object.keys(data).length > 0
    return any ? 'Please fix the highlighted fields and try again.' : payload?.message
  }
}