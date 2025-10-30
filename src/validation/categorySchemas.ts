import * as yup from 'yup'
export const categorySchema = yup.object({
  name: yup.string().trim().required('Name is required').max(64, 'Max 64 characters'),
})
export type CategoryFormValues = yup.InferType<typeof categorySchema>

export const subcategorySchema = yup.object({
  name: yup.string().trim().required('Name is required').max(32, 'Max 32 characters'),
  category_id: yup.string().trim().required('Category is required'),
})
export type SubcategoryFormValues = yup.InferType<typeof subcategorySchema>
