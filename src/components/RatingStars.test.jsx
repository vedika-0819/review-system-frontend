import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import RatingStars from './RatingStars'

describe('RatingStars', () => {
  it('calls onChange when interactive and a star is clicked', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<RatingStars value={0} interactive onChange={onChange} />)

    await user.click(screen.getByLabelText('Rate 4 stars'))

    expect(onChange).toHaveBeenCalledWith(4)
  })

  it('renders five star controls when interactive', () => {
    render(<RatingStars value={3} interactive onChange={vi.fn()} />)

    expect(screen.getByLabelText('Rate 1 stars')).toBeInTheDocument()
    expect(screen.getByLabelText('Rate 5 stars')).toBeInTheDocument()
  })
})
