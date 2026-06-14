import * as yup from 'yup'

const nameRule = yup
  .string()
  .required('Name is required')
  .min(20, 'Name must be at least 20 characters')
  .max(60, 'Name must be at most 60 characters')

const passwordRule = yup
  .string()
  .required('Password is required')
  .min(8, 'Password must be at least 8 characters')
  .max(16, 'Password must be at most 16 characters')
  .matches(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .matches(
    /[!@#$%^&*(),.?":{}|<>]/,
    'Password must contain at least one special character',
  )

const emailRule = yup
  .string()
  .required('Email is required')
  .email('Please enter a valid email address')

const addressRule = yup
  .string()
  .required('Address is required')
  .max(400, 'Address must be at most 400 characters')

export const loginSchema = yup.object({
  email: emailRule,
  password: yup.string().required('Password is required'),
})

export const signupSchema = yup.object({
  name: nameRule,
  email: emailRule,
  address: addressRule,
  password: passwordRule,
})

export const passwordSchema = yup.object({
  currentPassword: yup.string().required('Current password is required'),
  newPassword: passwordRule,
  confirmPassword: yup
    .string()
    .required('Please confirm your new password')
    .oneOf([yup.ref('newPassword')], 'Passwords must match'),
})

export const userSchema = yup.object({
  name: nameRule,
  email: emailRule,
  address: addressRule,
  password: passwordRule,
  role: yup
    .string()
    .required('Role is required')
    .oneOf(['admin', 'user', 'owner'], 'Invalid role'),
})

export const storeSchema = yup.object({
  name: nameRule,
  email: emailRule,
  address: addressRule,
  ownerId: yup.string().required('Owner is required'),
})

export const ratingSchema = yup.object({
  rating: yup
    .number()
    .required('Rating is required')
    .integer('Rating must be a whole number')
    .min(1, 'Rating must be at least 1')
    .max(5, 'Rating must be at most 5'),
})
