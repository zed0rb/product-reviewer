type PBFieldError = { message?: string; code?: string }
type PBPayload = { message?: string; data?: Record<string, PBFieldError> } | undefined

type Kind = 'category' | 'sub-category' | 'product' | 'review' | 'generic'

type FieldMessageOverride = Partial<Record<string,
  (raw: PBFieldError, lowerMsg: string, lowerCode: string) => string | undefined
>>

export function usePBErrorMapping(
  setFieldError: (field: string, msg: string) => void,
  opts?: { kind?: Kind; overrides?: FieldMessageOverride }
) {
  const kind = opts?.kind ?? 'generic'
  const overrides = opts?.overrides ?? {}

  const lower = (s?: string) => (s ?? '').toLowerCase()

  function friendlyDefault(field: string, fe: PBFieldError): string | undefined {
    const lm = lower(fe.message)
    const lc = lower(fe.code)

    if (field === 'images' || field === 'files') {
      if (lm.includes('max') || lc.includes('max')) return field === 'images' ? 'You can upload up to 5 images.' : 'Too many files uploaded.'
      if (lm.includes('mime') || lm.includes('type')) return field === 'files' ? 'Only PDF files are allowed.' : 'Only image files are allowed.'
      if (lm.includes('size') || lm.includes('exceed')) return field === 'files' ? 'Each PDF must be ≤ 10MB.' : 'Each image must be ≤ 5MB.'
    }
    if (field === 'cover_image') {
      if (lm.includes('mime') || lm.includes('type')) return 'Cover must be an image.'
      if (lm.includes('required')) return 'Cover image is required.'
      if (lm.includes('size') || lm.includes('exceed')) return 'Cover image must be ≤ 5MB.'
    }

    // sub-categories: unique name
    if (field === 'name' && (lm.includes('unique') || lc.includes('validation_unique'))) {
      if (kind === 'category') return 'A category with this name already exists.'
      if (kind === 'sub-category') return 'A sub-category with this name already exists.'
      return 'This name is already used.'
    }

    if (lm.includes('required') || lc.includes('validation_required')) {
      return `${field.replace(/_/g, ' ')} is required.`
    }

    return fe.message
  }

  return function mapPocketBaseErrors(err: unknown): string | undefined {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const res = (err as any)?.response
    if (!res) return 'Can’t reach server. Please try again.'
    const status = Number(res.status ?? 0)
    if (status >= 500) return 'Server error. Please try again.'

    const payload = res.data as PBPayload
    const data = payload?.data ?? {}

    Object.entries(data).forEach(([field, fe]) => {
      const lm = lower(fe?.message)
      const lc = lower(fe?.code)
      const custom = overrides[field]?.(fe, lm, lc)
      const msg = custom ?? friendlyDefault(field, fe)
      if (msg) setFieldError(field, msg)
    })

    const anyField = Object.keys(data).length > 0
    return anyField ? 'Please fix the highlighted fields and try again.' : payload?.message
  }
}
