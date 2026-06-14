import { yupResolver } from '@hookform/resolvers/yup'
import {
  Box,
  Button,
  CircularProgress,
  Divider,
  List,
  ListItem,
  ListItemText,
  Paper,
  Typography,
} from '@mui/material'
import { useCallback, useEffect, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { useParams } from 'react-router-dom'
import RatingStars from '../../components/RatingStars'
import { useAuth } from '../../context/AuthContext'
import { useNotification } from '../../context/NotificationContext'
import * as ratingService from '../../services/ratingService'
import * as storeService from '../../services/storeService'
import {
  formatDate,
  getErrorMessage,
  getRatingId,
  getUserId,
  normalizeList,
} from '../../utils/helpers'
import { ratingSchema } from '../../utils/validators'

export default function StoreDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const { showError, showSuccess } = useNotification()
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [store, setStore] = useState(null)
  const [ratings, setRatings] = useState([])
  const [average, setAverage] = useState(0)
  const [existingRating, setExistingRating] = useState(null)

  const {
    control,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(ratingSchema),
    defaultValues: { rating: 0 },
  })

  const selectedRating = useWatch({ control, name: 'rating' })

  const loadStoreData = useCallback(async () => {
    setLoading(true)
    try {
      const [storeData, ratingsData, averageData, userRating] = await Promise.all([
        storeService.getStoreById(id),
        ratingService.getRatingsByStore(id),
        ratingService.getStoreAverageRating(id),
        ratingService.getUserStoreRating(getUserId(user), id).catch(() => null),
      ])

      setStore(storeData)
      setRatings(normalizeList(ratingsData))
      setAverage(averageData?.average ?? averageData?.averageRating ?? averageData?.rating ?? 0)

      if (userRating && (userRating.rating || userRating.rating === 0)) {
        setExistingRating(userRating)
        setValue('rating', userRating.rating)
      } else if (userRating?.ratingValue) {
        setExistingRating(userRating)
        setValue('rating', userRating.ratingValue)
      }
    } catch (error) {
      showError(getErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }, [id, user, setValue, showError])

  useEffect(() => {
    loadStoreData()
  }, [loadStoreData])

  const onSubmit = async (values) => {
    if (!values.rating) {
      showError('Please select a rating between 1 and 5')
      return
    }

    setSubmitting(true)
    try {
      if (existingRating) {
        await ratingService.updateRating(getRatingId(existingRating), {
          rating: values.rating,
        })
        showSuccess('Rating updated successfully')
      } else {
        await ratingService.createRating({
          store_id: id,
          user_id: getUserId(user),
          rating: values.rating,
        })
        showSuccess('Rating submitted successfully')
      }
      await loadStoreData()
    } catch (error) {
      showError(getErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" py={6}>
        <CircularProgress />
      </Box>
    )
  }

  if (!store) {
    return <Typography color="text.secondary">Store not found.</Typography>
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        {store.name}
      </Typography>
      <Typography variant="body1" color="text.secondary" mb={2}>
        {store.address}
      </Typography>

      <Box display="flex" alignItems="center" gap={1} mb={4}>
        <RatingStars value={average} />
        <Typography variant="body1">{average.toFixed(1)} average</Typography>
      </Box>

      <Paper sx={{ p: 3, mb: 4 }} variant="outlined">
        <Typography variant="h6" gutterBottom>
          {existingRating ? 'Update Your Rating' : 'Rate This Store'}
        </Typography>
        <Box component="form" onSubmit={handleSubmit(onSubmit)}>
          <RatingStars
            value={selectedRating}
            interactive
            onChange={(value) => setValue('rating', value, { shouldValidate: true })}
          />
          {errors.rating && (
            <Typography variant="caption" color="error" display="block" mt={1}>
              {errors.rating.message}
            </Typography>
          )}
          <Button type="submit" variant="contained" sx={{ mt: 2 }} disabled={submitting}>
            {submitting ? 'Saving...' : existingRating ? 'Update Rating' : 'Submit Rating'}
          </Button>
        </Box>
      </Paper>

      <Typography variant="h6" gutterBottom>
        Recent Ratings
      </Typography>
      {ratings.length === 0 ? (
        <Typography color="text.secondary">No ratings yet.</Typography>
      ) : (
        <List>
          {ratings.map((rating, index) => (
            <Box key={getRatingId(rating) ?? index}>
              <ListItem alignItems="flex-start">
                <ListItemText
                  primary={
                    <Box display="flex" alignItems="center" gap={1}>
                      <Typography variant="subtitle2">
                        {rating.user?.name || rating.userName || 'Anonymous'}
                      </Typography>
                      <RatingStars value={rating.rating} size="small" />
                    </Box>
                  }
                  secondary={formatDate(rating.createdAt || rating.updatedAt)}
                />
              </ListItem>
              <Divider component="li" />
            </Box>
          ))}
        </List>
      )}
    </Box>
  )
}
