import {
  Box,
  Card,
  CardContent,
  CircularProgress,
  Grid,
  Link,
  List,
  ListItem,
  ListItemText,
  Typography,
} from '@mui/material'
import { useEffect, useState } from 'react'
import { Link as RouterLink } from 'react-router-dom'
import RatingStars from '../../components/RatingStars'
import { useAuth } from '../../context/AuthContext'
import { useNotification } from '../../context/NotificationContext'
import * as dashboardService from '../../services/dashboardService'
import { formatDate, getErrorMessage, getStoreId, normalizeList } from '../../utils/helpers'

export default function OwnerDashboard() {
  const { user } = useAuth()
  const { showError } = useNotification()
  const [loading, setLoading] = useState(true)
  const [dashboard, setDashboard] = useState(null)

  useEffect(() => {
    const loadDashboard = async () => {
      setLoading(true)
      try {
        const ownerId = user?.id ?? user?._id ?? user?.userId
        const data = await dashboardService.getOwnerDashboard(ownerId)
        setDashboard(data)
      } catch (error) {
        showError(getErrorMessage(error))
      } finally {
        setLoading(false)
      }
    }
    loadDashboard()
  }, [user, showError])

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" py={6}>
        <CircularProgress />
      </Box>
    )
  }

  const stores = normalizeList(dashboard?.stores ?? dashboard)
  const recentRaters = normalizeList(dashboard?.recentRatings ?? dashboard?.recentRaters ?? [])

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Owner Dashboard
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={4}>
        Overview of your stores and recent ratings
      </Typography>

      <Typography variant="h6" gutterBottom>
        Your Stores
      </Typography>
      {stores.length === 0 ? (
        <Typography color="text.secondary" mb={4}>
          You don&apos;t own any stores yet.
        </Typography>
      ) : (
        <Grid container spacing={3} mb={4}>
          {stores.map((store) => {
            const storeId = getStoreId(store)
            const average =
              store.averageRating ?? store.average ?? store.ratingAverage ?? 0
            return (
              <Grid item xs={12} sm={6} md={4} key={storeId}>
                <Card variant="outlined">
                  <CardContent>
                    <Link component={RouterLink} to={`/stores/${storeId}`} underline="hover">
                      <Typography variant="h6">{store.name}</Typography>
                    </Link>
                    <Typography variant="body2" color="text.secondary" my={1}>
                      {store.address}
                    </Typography>
                    <Box display="flex" alignItems="center" gap={1}>
                      <RatingStars value={average} size="small" />
                      <Typography variant="body2">{Number(average).toFixed(1)}</Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            )
          })}
        </Grid>
      )}

      <Typography variant="h6" gutterBottom>
        Recent Raters
      </Typography>
      {recentRaters.length === 0 ? (
        <Typography color="text.secondary">No recent ratings.</Typography>
      ) : (
        <List>
          {recentRaters.map((entry, index) => (
            <ListItem key={entry.id ?? entry._id ?? index} divider>
              <ListItemText
                primary={`${entry.user?.name || entry.userName || 'User'} rated ${entry.store?.name || entry.storeName || 'a store'}`}
                secondary={
                  <>
                    <RatingStars value={entry.rating} size="small" />
                    {' · '}
                    {formatDate(entry.createdAt || entry.updatedAt)}
                  </>
                }
              />
            </ListItem>
          ))}
        </List>
      )}
    </Box>
  )
}
