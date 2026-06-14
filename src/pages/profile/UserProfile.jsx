import { Box, Button, Paper, Typography } from '@mui/material'
import { Link as RouterLink } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function UserProfile() {
  const { user } = useAuth()

  return (
    <Paper sx={{ p: 3, maxWidth: 560 }}>
      <Typography variant="h4" gutterBottom>
        Profile
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        Your account information
      </Typography>

      <Box display="grid" gap={1.5} mb={3}>
        <Typography>
          <strong>Name:</strong> {user?.name}
        </Typography>
        <Typography>
          <strong>Email:</strong> {user?.email}
        </Typography>
        <Typography>
          <strong>Role:</strong> {user?.role}
        </Typography>
        <Typography>
          <strong>Address:</strong> {user?.address}
        </Typography>
      </Box>

      <Button component={RouterLink} to="/password" variant="contained">
        Change Password
      </Button>
    </Paper>
  )
}
