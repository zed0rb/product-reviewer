import * as yup from 'yup'

const IMAGE_TYPES = [
  'image/png',
  'image/vnd.mozilla.apng',
  'image/jpeg',
  'image/webp',
  'image/svg+xml',
] as const

const PDF_TYPES = ['application/pdf'] as const

const MB = (n: number) => n * 1024 * 1024
const IMAGE_MAX_SIZE = MB(5)
const PDF_MAX_SIZE = MB(10)
const IMAGES_MAX_SELECT = 5
const FILES_MAX_SELECT = 5

const isEmpty = (fl?: FileList | null) => !fl || fl.length === 0

const everyFile = (
  fl: FileList,
  predicate: (f: File) => true | string
): true | string => {
  for (const f of Array.from(fl)) {
    const res = predicate(f)
    if (res !== true) return res // return first failure reason
  }
  return true
}

const requireExactlyOne = (
  fl: FileList | null | undefined,
  createError: (msg: string) => yup.ValidationError
) => {
  if (!fl || fl.length === 0) return createError('Cover image is required')
  if (fl.length !== 1) return createError('Cover image must contain exactly 1 file')
  return true
}

const maxSelect = (
  fl: FileList | null | undefined,
  limit: number,
  createError: (msg: string) => yup.ValidationError
) => {
  if (isEmpty(fl)) return true
  if ((fl as FileList).length > limit) {
    return createError(`You can select at most ${limit} file(s)`)
  }
  return true
}

const allowedTypes = (
  fl: FileList | null | undefined,
  allowed: readonly string[],
  createError: (msg: string) => yup.ValidationError
) => {
  if (isEmpty(fl)) return true
  const res = everyFile(fl as FileList, (file) =>
    allowed.includes(file.type)
      ? true
      : `“${file.name}” has unsupported type ${file.type}`
  )
  return res === true ? true : createError(res)
}

const maxSize = (
  fl: FileList | null | undefined,
  limit: number,
  createError: (msg: string) => yup.ValidationError
) => {
  if (isEmpty(fl)) return true
  const res = everyFile(fl as FileList, (file) =>
    file.size <= limit ? true : `“${file.name}” exceeds ${Math.round(limit / (1024 * 1024))}MB`
  )
  return res === true ? true : createError(res)
}

const requiredStr = (label: string) => yup.string().trim().required(`${label} is required`)

export const productBaseSchema = yup.object({
  name: requiredStr('Name').max(128, 'Max 128 characters'),
  category_id: requiredStr('Category'),
  sub_category_id: yup.string().trim().optional(),
  short_description: requiredStr('Short description').max(512, 'Max 512 characters'),
  description: requiredStr('Description').max(12000, 'Max 12000 characters'),
})

export const createProductSchema = productBaseSchema.shape({
  cover_image: yup
    .mixed<FileList>()
    .test('cover-required-1', (fl, ctx) => requireExactlyOne(fl, (m) => ctx.createError({ message: m })))
    .test('cover-type', (fl, ctx) => allowedTypes(fl, IMAGE_TYPES, (m) => ctx.createError({ message: `Cover: ${m}` })))
    .test('cover-size', (fl, ctx) => maxSize(fl, IMAGE_MAX_SIZE, (m) => ctx.createError({ message: `Cover: ${m}` }))),

  images: yup
    .mixed<FileList>()
    .test('images-max-select', (fl, ctx) => maxSelect(fl, IMAGES_MAX_SELECT, (m) => ctx.createError({ message: m })))
    .test('images-type', (fl, ctx) => allowedTypes(fl, IMAGE_TYPES, (m) => ctx.createError({ message: m })))
    .test('images-size', (fl, ctx) => maxSize(fl, IMAGE_MAX_SIZE, (m) => ctx.createError({ message: m }))),

  files: yup
    .mixed<FileList>()
    .test('files-max-select', (fl, ctx) => maxSelect(fl, FILES_MAX_SELECT, (m) => ctx.createError({ message: m })))
    .test('files-type', (fl, ctx) => allowedTypes(fl, PDF_TYPES, (m) => ctx.createError({ message: m })))
    .test('files-size', (fl, ctx) => maxSize(fl, PDF_MAX_SIZE, (m) => ctx.createError({ message: m }))),
})

export const updateProductSchema = productBaseSchema.shape({
  cover_image: yup
    .mixed<FileList>()
    .test('cover-type', (fl, ctx) => allowedTypes(fl, IMAGE_TYPES, (m) => ctx.createError({ message: `Cover: ${m}` })))
    .test('cover-size', (fl, ctx) => maxSize(fl, IMAGE_MAX_SIZE, (m) => ctx.createError({ message: `Cover: ${m}` }))),

  images: createProductSchema.fields.images,
  files: createProductSchema.fields.files,
})

/* === Types === */
export type ProductCreateValues = yup.InferType<typeof createProductSchema>
export type ProductUpdateValues = yup.InferType<typeof updateProductSchema>