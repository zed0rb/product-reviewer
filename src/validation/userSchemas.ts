import * as yup from 'yup'

export const userUpdateSchema = yup.object({
  name: yup
    .string()
    .transform(v => (typeof v === 'string' ? v.trim() : ''))
    .required('Name is required')
    .max(255, 'Max 255 characters'),
})

export const passwordChangeSchema = yup.object({
  password: yup
    .string()
    .required('New password is required')
    .min(8, 'Password must be at least 8 characters')
    .max(71, 'Max 71 characters'),
  passwordConfirm: yup
    .string()
    .required('Please confirm your password')
    .oneOf([yup.ref('password')], 'Passwords must match'),
})
