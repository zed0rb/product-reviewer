type PBFieldError = { message?: string; code?: string }
type PBPayload = { message?: string; data?: Record<string, PBFieldError> } | undefined

type Kind = 'category' | 'sub-category' | 'product' | 'review' | 'generic' | 'user'

type FieldMessageOverride = Partial<
  Record<string, (raw: PBFieldError, lowerMsg: string, lowerCode: string) => string | undefined>
>

export type PBMappingOptions = {
  kind?: Kind
  overrides?: FieldMessageOverride
  showBannerOnFieldErrors?: boolean
}

const FIELD_LABELS: Partial<Record<Kind, Record<string, string>>> = {
  user: {
    email: 'email',
    name: 'name',
  },
  category: {
    name: 'category name',
  },
  'sub-category': {
    name: 'sub-category name',
    category_id: 'category',
  },
  product: {
    name: 'product name',
  },
  review: {},
  generic: {},
}

const lower = (s?: string) => (s ?? '').toLowerCase()

function labelFor(kind: Kind, field: string): string | undefined {
  const byKind = FIELD_LABELS[kind] || {}
  return byKind[field] || field.replace(/_/g, ' ')
}

function friendlyDefault(kind: Kind, field: string, fe: PBFieldError): string | undefined {
  const lm = lower(fe.message)
  const lc = lower(fe.code)

  if (field === 'images' || field === 'files') {
    if (lm.includes('max') || lc.includes('max')) return field === 'images'
      ? 'You can upload up to 5 images.'
      : 'Too many files uploaded.'
    if (lm.includes('mime') || lm.includes('type')) return field === 'files'
      ? 'Only PDF files are allowed.'
      : 'Only image files are allowed.'
    if (lm.includes('size') || lm.includes('exceed')) return field === 'files'
      ? 'Each PDF must be ≤ 10MB.'
      : 'Each image must be ≤ 5MB.'
  }

  if (field === 'cover_image') {
    if (lm.includes('mime') || lm.includes('type')) return 'Cover must be an image.'
    if (lm.includes('required')) return 'Cover image is required.'
    if (lm.includes('size') || lm.includes('exceed')) return 'Cover image must be ≤ 5MB.'
  }

  if (lm.includes('unique') || lc.includes('validation_unique')) {
    const label = labelFor(kind, field)
    if (field === 'email') return 'This email is already registered.'
    if (field === 'name') {
      if (kind === 'category') return 'A category with this name already exists.'
      if (kind === 'sub-category') return 'A sub-category with this name already exists.'
      return 'This name is already taken.'
    }
    return `This ${label} is already taken.`
  }

  if (lm.includes('required') || lc.includes('validation_required')) {
    const label = labelFor(kind, field)
    return `${label} is required.`
  }

  return fe.message
}

export function usePBErrorMapping(
  setFieldError: (field: string, msg: string) => void,
  opts?: PBMappingOptions,
) {
  const kind = opts?.kind ?? 'generic'
  const overrides = opts?.overrides ?? {}
  const showBannerOnFieldErrors = !!opts?.showBannerOnFieldErrors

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
      const msg = custom ?? friendlyDefault(kind, field, fe)
      if (msg) setFieldError(field, msg)
    })

    const anyField = Object.keys(data).length > 0
    if (anyField && !showBannerOnFieldErrors) return undefined
    return anyField ? 'Please fix the highlighted fields and try again.' : payload?.message
  }
}

export function mapPBDeleteError(err: unknown, ctx: { kind: Kind }): Error {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const e = err as any
  const status: number | undefined = e?.response?.status
  const rawMsg: string = String(e?.response?.data?.message || e?.message || '')
  const msg = lower(rawMsg)

  if (status === 401 || status === 403) return new Error('You don’t have permission to perform this action.')
  if (status === 404) return new Error('Record not found or you don’t have access to it.')
  if (status === 400 && (msg.includes('required relation') || msg.includes('constraint'))) {
    switch (ctx.kind) {
      case 'sub-category':
        return new Error('This sub-category is used by products. Reassign or delete those products first.')
      case 'category':
        return new Error('This category has sub-categories or products. Reassign or delete them first.')
      case 'product':
        return new Error('This product is referenced and cannot be deleted yet.')
      case 'review':
        return new Error('This review can’t be deleted due to a relation constraint.')
      default:
        return new Error('This record is still referenced by other data. Remove references first.')
    }
  }

  if (!status) return new Error('Can’t reach server. Please try again.')
  if (status >= 500) return new Error('Server error. Please try again later.')
  return new Error('Delete failed. Please try again or contact an administrator.')
}

export type HttpMessageOptions = {
  preferServerMessage?: boolean
  contains?: Array<[match: string, friendly: string]>
}

export function friendlyHttpMessage(
  err: unknown,
  fallback = 'Request failed. Please try again.',
  opts?: HttpMessageOptions,
): string {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const anyErr = err as any
  const res = anyErr?.response
  const status: number | undefined = res?.status
  const serverMsg: string = String(res?.data?.message || anyErr?.message || '').trim()
  const msgLc = lower(serverMsg)

  if (!res) return 'Can’t reach server. Please try again.'
  if ((status ?? 0) >= 500) return 'Server error. Please try again.'

  for (const [needle, friendly] of opts?.contains ?? []) {
    if (msgLc.includes(needle)) return friendly
  }

  if (opts?.preferServerMessage && serverMsg) return serverMsg
  return serverMsg || fallback
}
