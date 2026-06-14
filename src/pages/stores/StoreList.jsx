import SearchIcon from '@mui/icons-material/Search'
import {
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  CircularProgress,
  Grid,
  InputAdornment,
  TextField,
  Typography,
} from '@mui/material'
import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import RatingStars from '../../components/RatingStars'
import { useNotification } from '../../context/NotificationContext'
import * as ratingService from '../../services/ratingService'
import * as storeService from '../../services/storeService'
import { useAuth } from '../../context/AuthContext'
import {
  getErrorMessage,
  getStoreId,
  normalizeList,
  ROLES,
} from '../../utils/helpers'

export default function StoreList() {
  const { showError } = useNotification()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [loading, setLoading] = useState(true)
  const [stores, setStores] = useState([])
  const [averages, setAverages] = useState({})
  const [userRatings, setUserRatings] = useState({})
  const [searchQuery, setSearchQuery] = useState('')

  const loadStores = useCallback(async () => {
    setLoading(true)
    try {
      const data = searchQuery.trim()
        ? await storeService.searchStores(searchQuery.trim())
        : await storeService.getStores()
      const storeList = normalizeList(data)
      setStores(storeList)

      const averageEntries = await Promise.all(
        storeList.map(async (store) => {
          const storeId = getStoreId(store)
          try {
            const avgData = await ratingService.getStoreAverageRating(storeId)
            const average =
              avgData?.average ?? avgData?.averageRating ?? avgData?.rating ?? 0
            return [storeId, average]
          } catch {
            return [storeId, 0]
          }
        }),
      )
      setAverages(Object.fromEntries(averageEntries))

      if (user?.role === ROLES.USER) {
        const ratingEntries = await Promise.all(
          storeList.map(async (store) => {
            const storeId = getStoreId(store)
            try {
              const userRatingData = await ratingService.getUserStoreRating(
                user.id,
                storeId,
              )
              const rating =
                userRatingData?.rating ?? userRatingData?.ratingValue ?? null
              return [storeId, rating]
            } catch {
              return [storeId, null]
            }
          }),
        )
        setUserRatings(Object.fromEntries(ratingEntries))
      } else {
        setUserRatings({})
      }
    } catch (error) {
      showError(getErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }, [searchQuery, showError, user])

  useEffect(() => {
    loadStores()
  }, [loadStores])

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Stores
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        Browse stores and submit your ratings
      </Typography>

      <TextField
        fullWidth
        placeholder="Search stores by name or address"
        value={searchQuery}
        onChange={(event) => setSearchQuery(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') loadStores()
        }}
        sx={{ mb: 3, maxWidth: 480 }}
        InputProps={{
          endAdornment: (
            <InputAdornment position="end">
              <SearchIcon sx={{ cursor: 'pointer' }} onClick={loadStores} />
            </InputAdornment>
          ),
        }}
      />

      {loading ? (
        <Box display="flex" justifyContent="center" py={6}>
          <CircularProgress />
        </Box>
      ) : stores.length === 0 ? (
        <Typography color="text.secondary">No stores found.</Typography>
      ) : (
        <Grid container spacing={3}>
          {stores.map((store) => {
            const storeId = getStoreId(store)
            return (
              <Grid item xs={12} sm={6} md={4} key={storeId}>
                <Card variant="outlined">
                  <CardActionArea onClick={() => navigate(`/stores/${storeId}`)}>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        {store.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" mb={2}>
                        {store.address}
                      </Typography>
                      <Box display="flex" alignItems="center" gap={1} mb={1}>
                        <RatingStars value={averages[storeId] || 0} size="small" />
                        <Typography variant="body2" color="text.secondary">
                          {(averages[storeId] || 0).toFixed(1)} average
                        </Typography>
                      </Box>
                      {user?.role === ROLES.USER && userRatings[storeId] != null ? (
                        <Typography variant="body2" color="text.primary" mb={1}>
                          Your Rating: {userRatings[storeId]}
                        </Typography>
                      ) : null}
                      <Button
                        size="small"
                        variant="outlined"
                        onClick={(event) => {
                          event.stopPropagation()
                          navigate(`/stores/${storeId}`)
                        }}
                      >
                        {user?.role === ROLES.USER && userRatings[storeId] != null
                          ? 'Edit Rating'
                          : 'Rate Store'}
                      </Button>
                    </CardContent>
                  </CardActionArea>
                </Card>
              </Grid>
            )
          })}
        </Grid>
      )}
    </Box>
  )
}
