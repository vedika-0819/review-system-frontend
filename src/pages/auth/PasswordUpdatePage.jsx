import { yupResolver } from '@hookform/resolvers/yup'
import { Box, Button, Paper, TextField, Typography } from '@mui/material'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useNotification } from '../../context/NotificationContext'
import * as authService from '../../services/authService'
import { getErrorMessage, getUserId } from '../../utils/helpers'
import { passwordSchema } from '../../utils/validators'

export default function PasswordUpdatePage() {
  const { user } = useAuth()
  const { showError, showSuccess } = useNotification()
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(passwordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  })

  const onSubmit = async (values) => {
    setSubmitting(true)
    try {
      await authService.updatePassword(getUserId(user), {
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      })
      showSuccess('Password updated successfully')
      reset()
      navigate('/profile')
    } catch (error) {
      showError(getErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Paper sx={{ p: 3, maxWidth: 480 }}>
      <Typography variant="h5" gutterBottom>
        Change Password
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        Update your account password
      </Typography>
      <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <TextField
          fullWidth
          label="Current Password"
          type="password"
          margin="normal"
          {...register('currentPassword')}
          error={Boolean(errors.currentPassword)}
          helperText={errors.currentPassword?.message}
        />
        <TextField
          fullWidth
          label="New Password"
          type="password"
          margin="normal"
          {...register('newPassword')}
          error={Boolean(errors.newPassword)}
          helperText={errors.newPassword?.message}
        />
        <TextField
          fullWidth
          label="Confirm New Password"
          type="password"
          margin="normal"
          {...register('confirmPassword')}
          error={Boolean(errors.confirmPassword)}
          helperText={errors.confirmPassword?.message}
        />
        <Button type="submit" variant="contained" sx={{ mt: 3 }} disabled={submitting}>
          {submitting ? 'Updating...' : 'Update Password'}
        </Button>
      </Box>
    </Paper>
  )
}
