import StarIcon from '@mui/icons-material/Star'
import StarBorderIcon from '@mui/icons-material/StarBorder'
import { Box, IconButton } from '@mui/material'

export default function RatingStars({
  value = 0,
  max = 5,
  interactive = false,
  size = 'medium',
  onChange,
}) {
  const iconSize = size === 'small' ? 'small' : 'medium'

  const handleClick = (rating) => {
    if (interactive && onChange) {
      onChange(rating)
    }
  }

  return (
    <Box display="flex" alignItems="center" gap={0.25}>
      {Array.from({ length: max }, (_, index) => {
        const starValue = index + 1
        const filled = starValue <= Math.round(value)

        if (interactive) {
          return (
            <IconButton
              key={starValue}
              size={iconSize}
              onClick={() => handleClick(starValue)}
              aria-label={`Rate ${starValue} stars`}
              color={filled ? 'warning' : 'default'}
            >
              {filled ? <StarIcon fontSize={iconSize} /> : <StarBorderIcon fontSize={iconSize} />}
            </IconButton>
          )
        }

        return filled ? (
          <StarIcon key={starValue} fontSize={iconSize} color="warning" />
        ) : (
          <StarBorderIcon key={starValue} fontSize={iconSize} color="disabled" />
        )
      })}
    </Box>
  )
}
