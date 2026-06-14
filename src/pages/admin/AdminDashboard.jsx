import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Grid,
  Typography,
} from '@mui/material'
import { useEffect, useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import { useNotification } from '../../context/NotificationContext'
import * as dashboardService from '../../services/dashboardService'
import { getErrorMessage, normalizeStats } from '../../utils/helpers'

export default function AdminDashboard() {
  const { showError } = useNotification()
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState(null)

  useEffect(() => {
    const loadDashboard = async () => {
      setLoading(true)
      try {
        const data = await dashboardService.getAdminDashboard()
        setStats(normalizeStats(data))
      } catch (error) {
        showError(getErrorMessage(error))
      } finally {
        setLoading(false)
      }
    }
    loadDashboard()
  }, [showError])

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" py={6}>
        <CircularProgress />
      </Box>
    )
  }

  const cards = [
    {
      label: 'Total Users',
      value: (() => {
        const v = stats?.totalUsers ?? stats?.total_users ?? stats?.users ?? 0
        if (v && typeof v === 'object') return v.total_users ?? v.totalUsers ?? v.total ?? v.count ?? 0
        return v
      })(),
    },
    {
      label: 'Total Stores',
      value: (() => {
        const v = stats?.totalStores ?? stats?.total_stores ?? stats?.stores ?? 0
        if (v && typeof v === 'object') return v.total_stores ?? v.totalStores ?? v.total ?? v.count ?? 0
        return v
      })(),
    },
    {
      label: 'Total Ratings',
      value: (() => {
        const v = stats?.totalRatings ?? stats?.total_ratings ?? stats?.ratings ?? 0
        if (v && typeof v === 'object') return v.total_ratings ?? v.totalRatings ?? v.total ?? v.count ?? 0
        return v
      })(),
    },
  ]

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Admin Dashboard
      </Typography>
      <Typography variant="body1" color="text.secondary" mb={4}>
        Overview of platform activity
      </Typography>

      <Grid container spacing={3} mb={4}>
        {cards.map((card) => (
          <Grid item xs={12} sm={4} key={card.label}>
            <Card>
              <CardContent>
                <Typography color="text.secondary" gutterBottom>
                  {card.label}
                </Typography>
                <Typography variant="h4">{card.value}</Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Box display="flex" gap={2}>
        <Button component={RouterLink} to="/admin/users" variant="contained">
          Manage Users
        </Button>
        <Button component={RouterLink} to="/admin/stores" variant="outlined">
          Manage Stores
        </Button>
      </Box>
    </Box>
  )
}
