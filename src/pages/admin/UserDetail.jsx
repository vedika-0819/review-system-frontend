import { Box, Button, CircularProgress, Paper, Typography } from '@mui/material'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useNotification } from '../../context/NotificationContext'
import * as userService from '../../services/userService'
import { getErrorMessage, getRoleLabel, normalizeUser } from '../../utils/helpers'

export default function UserDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { showError } = useNotification()
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState(null)

  useEffect(() => {
    const loadUser = async () => {
      setLoading(true)
      try {
        const data = await userService.getUserById(id)
        setUser(normalizeUser(data))
      } catch (error) {
        showError(getErrorMessage(error))
      } finally {
        setLoading(false)
      }
    }
    loadUser()
  }, [id, showError])

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" py={6}>
        <CircularProgress />
      </Box>
    )
  }

  if (!user) {
    return <Typography color="text.secondary">User not found.</Typography>
  }

  return (
    <Paper sx={{ p: 3, maxWidth: 640 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h4" gutterBottom>
            User Details
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Full account details for the selected user
          </Typography>
        </Box>
        <Button variant="outlined" onClick={() => navigate(-1)}>
          Back
        </Button>
      </Box>

      <Box display="grid" gap={2}>
        <Typography>
          <strong>Name:</strong> {user.name}
        </Typography>
        <Typography>
          <strong>Email:</strong> {user.email}
        </Typography>
        <Typography>
          <strong>Role:</strong> {getRoleLabel(user.role)}
        </Typography>
        <Typography>
          <strong>Address:</strong> {user.address}
        </Typography>
        {user.role === 'owner' ? (
          <Typography>
            <strong>Owner Rating:</strong> {user.rating ?? user.averageRating ?? '—'}
          </Typography>
        ) : null}
      </Box>
    </Paper>
  )
}
