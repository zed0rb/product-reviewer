import * as yup from 'yup'

export const reviewSchema = yup.object({
  evualation: yup
    .number()
    .typeError('Rating is required')
    .required('Rating is required')
    .min(1, 'Rating must be between 1 and 5')
    .max(5, 'Rating must be between 1 and 5'),
  review: yup.string().trim().required('Review is required').max(5000, 'Max 5000 characters'),
})

export type ReviewFormValues = yup.InferType<typeof reviewSchema>
