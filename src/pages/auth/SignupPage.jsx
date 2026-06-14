import { yupResolver } from '@hookform/resolvers/yup'
import { Box, Button, Link, Paper, TextField, Typography } from '@mui/material'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link as RouterLink, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useNotification } from '../../context/NotificationContext'
import * as authService from '../../services/authService'
import { getErrorMessage, getHomeRoute } from '../../utils/helpers'
import { signupSchema } from '../../utils/validators'

export default function SignupPage() {
  const { login, isAuthenticated, user } = useAuth()
  const { showError, showSuccess } = useNotification()
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(signupSchema),
    defaultValues: { name: '', email: '', address: '', password: '' },
  })

  if (isAuthenticated) {
    return <Navigate to={getHomeRoute(user.role)} replace />
  }

  const onSubmit = async (values) => {
    setSubmitting(true)
    try {
      const userData = await authService.signup(values)
      login(userData)
      showSuccess('Account created successfully')
      navigate(getHomeRoute(userData.role), { replace: true })
    } catch (error) {
      showError(getErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh" px={2}>
      <Paper sx={{ p: 4, width: '100%', maxWidth: 480 }} elevation={3}>
        <Typography variant="h5" gutterBottom>
          Sign Up
        </Typography>
        <Typography variant="body2" color="text.secondary" mb={3}>
          Create a new account to browse and rate stores
        </Typography>
        <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
          <TextField
            fullWidth
            label="Name"
            margin="normal"
            {...register('name')}
            error={Boolean(errors.name)}
            helperText={errors.name?.message}
          />
          <TextField
            fullWidth
            label="Email"
            margin="normal"
            {...register('email')}
            error={Boolean(errors.email)}
            helperText={errors.email?.message}
          />
          <TextField
            fullWidth
            label="Address"
            margin="normal"
            multiline
            rows={2}
            {...register('address')}
            error={Boolean(errors.address)}
            helperText={errors.address?.message}
          />
          <TextField
            fullWidth
            label="Password"
            type="password"
            margin="normal"
            {...register('password')}
            error={Boolean(errors.password)}
            helperText={errors.password?.message}
          />
          <Button
            fullWidth
            type="submit"
            variant="contained"
            sx={{ mt: 3 }}
            disabled={submitting}
          >
            {submitting ? 'Creating account...' : 'Create Account'}
          </Button>
        </Box>
        <Typography variant="body2" mt={2}>
          Already have an account?{' '}
          <Link component={RouterLink} to="/login">
            Login
          </Link>
        </Typography>
      </Paper>
    </Box>
  )
}
