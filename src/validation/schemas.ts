import * as yup from 'yup'
import type { InferType } from 'yup'
import { validateUniqueEmail, validateUniqueName, validatePasswordMinLength } from '@/validators'

const emailRule = yup
  .string()
  .email('Enter a valid email')
  .required('Email is required')
  .test('unique-email', 'Email is already registered', validateUniqueEmail)

const nameRule = yup
  .string()
  .transform(v => (typeof v === 'string' ? v.trim() : ''))
  .required('Name is required')
  .max(255, 'Max 255 characters')
  .test('unique-name', 'Name is already taken', validateUniqueName)

const passwordRule = yup
  .string()
  .required('Password is required')
  .test('pw-min', 'Password must be at least 8 characters', (v) => validatePasswordMinLength(v, 8))
  .max(71, 'Max 71 characters')

export const registerSchema = yup.object({
  email: emailRule,
  name: nameRule,
  password: passwordRule,
  passwordConfirm: yup
    .string()
    .required('Please confirm your password')
    .oneOf([yup.ref('password')], 'Passwords must match'),
})
export type RegisterForm = InferType<typeof registerSchema>

export const loginSchema = yup.object({
  identity: yup.string().required('Email or name is required'),
  password: passwordRule,
})
export type LoginForm = InferType<typeof loginSchema>