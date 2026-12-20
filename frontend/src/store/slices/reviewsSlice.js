import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { reviewApi } from '@/api/reviewApi'
import { getErrorMessage } from '@/utils/apiError'

const emptyPagination = {
  total: 0,
  page: 1,
  limit: 50,
  totalPages: 1,
  hasNextPage: false,
  hasPreviousPage: false,
}

export function toReview(item) {
  if (!item) return null
  return {
    id: String(item.id || item._id || ''),
    rating: Number(item.rating) || 0,
    review: item.review || '',
    reviewedBy: item.reviewedBy || '',
    courseName: item.courseName || '',
    createdAt: item.createdAt || null,
    updatedAt: item.updatedAt || null,
  }
}

function unwrapReview(data) {
  return toReview(data?.review || data)
}

export const fetchReviews = createAsyncThunk(
  'reviews/fetchAll',
  async ({ page = 1, limit = 50, search = '' } = {}, { rejectWithValue }) => {
    try {
      const data = await reviewApi.list({
        page,
        limit,
        search: search || undefined,
      })
      const list = Array.isArray(data?.reviews) ? data.reviews : Array.isArray(data) ? data : []
      return {
        items: list.map(toReview).filter(Boolean),
        pagination: data?.pagination || {
          ...emptyPagination,
          total: list.length,
          page,
          limit,
        },
      }
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  },
)

export const fetchReviewById = createAsyncThunk('reviews/fetchById', async (id, { rejectWithValue }) => {
  try {
    const data = await reviewApi.getById(id)
    const review = unwrapReview(data)
    if (!review?.id) {
      return rejectWithValue('This review was not found.')
    }
    return review
  } catch (error) {
    return rejectWithValue(getErrorMessage(error))
  }
})

export const createReview = createAsyncThunk('reviews/create', async (payload, { rejectWithValue }) => {
  try {
    const data = await reviewApi.create(payload)
    const review = unwrapReview(data)
    if (!review?.id) {
      return rejectWithValue('Review was created, but the server did not return it.')
    }
    return review
  } catch (error) {
    return rejectWithValue(getErrorMessage(error))
  }
})

export const updateReview = createAsyncThunk('reviews/update', async ({ id, ...payload }, { rejectWithValue }) => {
  try {
    const data = await reviewApi.update(id, payload)
    const review = unwrapReview(data)
    if (!review?.id) {
      return rejectWithValue('Review was updated, but the server did not return it.')
    }
    return review
  } catch (error) {
    return rejectWithValue(getErrorMessage(error))
  }
})

export const deleteReview = createAsyncThunk('reviews/delete', async (id, { rejectWithValue }) => {
  try {
    await reviewApi.remove(id)
    return id
  } catch (error) {
    return rejectWithValue(getErrorMessage(error))
  }
})

const initialState = {
  items: [],
  current: null,
  pagination: emptyPagination,
  status: 'idle',
  request: '',
  error: null,
}

const reviewsSlice = createSlice({
  name: 'reviews',
  initialState,
  reducers: {
    clearReviewFeedback(state) {
      state.status = 'idle'
      state.request = ''
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchReviews.pending, pending)
      .addCase(fetchReviews.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.error = null
        state.items = action.payload.items
        state.pagination = action.payload.pagination
      })
      .addCase(fetchReviews.rejected, rejected)
      .addCase(fetchReviewById.pending, pending)
      .addCase(fetchReviewById.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.error = null
        state.current = action.payload
        const index = state.items.findIndex((item) => item.id === action.payload.id)
        if (index >= 0) state.items[index] = action.payload
      })
      .addCase(fetchReviewById.rejected, rejected)
      .addCase(createReview.pending, pending)
      .addCase(createReview.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.error = null
        state.items.unshift(action.payload)
        state.pagination.total += 1
      })
      .addCase(createReview.rejected, rejected)
      .addCase(updateReview.pending, pending)
      .addCase(updateReview.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.error = null
        state.current = action.payload
        const index = state.items.findIndex((item) => item.id === action.payload.id)
        if (index >= 0) state.items[index] = action.payload
      })
      .addCase(updateReview.rejected, rejected)
      .addCase(deleteReview.pending, pending)
      .addCase(deleteReview.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.error = null
        state.items = state.items.filter((item) => item.id !== action.payload)
        if (state.current?.id === action.payload) state.current = null
        state.pagination.total = Math.max(0, state.pagination.total - 1)
      })
      .addCase(deleteReview.rejected, rejected)
  },
})

function pending(state, action) {
  state.status = 'loading'
  state.request = action.type
  state.error = null
}

function rejected(state, action) {
  state.status = 'failed'
  state.request = action.type
  state.error = action.payload || 'Request failed'
}

export const { clearReviewFeedback } = reviewsSlice.actions
export default reviewsSlice.reducer
