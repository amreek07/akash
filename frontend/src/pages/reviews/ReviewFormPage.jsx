import { useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import ReviewForm from '@/components/reviews/ReviewForm'
import { paths } from '@/routes/paths'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { clearReviewFeedback, createReview, fetchReviewById, updateReview } from '@/store/slices/reviewsSlice'

export default function ReviewFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const { items, current, status, request, error } = useAppSelector((state) => state.reviews)
  const isEdit = Boolean(id)
  const review = items.find((item) => item.id === id) || (current?.id === id ? current : null)
  const loadingReview = isEdit && !review && status !== 'failed'
  const saving = status === 'loading' && (request.startsWith('reviews/create') || request.startsWith('reviews/update'))
  const saveError =
    status === 'failed' && (request.startsWith('reviews/create') || request.startsWith('reviews/update'))
      ? error
      : null

  useEffect(() => {
    dispatch(clearReviewFeedback())
    if (isEdit) dispatch(fetchReviewById(id))
  }, [dispatch, id, isEdit])

  if (isEdit && !review && !loadingReview) {
    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-line bg-white p-8 text-center">
        <h2 className="text-xl font-semibold text-heading">This review is not in the list</h2>
        {error ? <p className="mt-2 text-sm text-muted">{error}</p> : null}
        <Link to={paths.reviews} className="mt-4 inline-flex text-sm font-semibold text-logo hover:underline">
          Back to reviews
        </Link>
      </div>
    )
  }

  if (loadingReview) {
    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-line bg-white p-8 text-center">
        <h2 className="text-xl font-semibold text-heading">Loading review</h2>
        <p className="mt-2 text-sm text-muted">Fetching the latest details from the server.</p>
      </div>
    )
  }

  async function handleSubmit(values) {
    const result = isEdit
      ? await dispatch(updateReview({ id: review.id, ...values }))
      : await dispatch(createReview(values))
    const succeeded = isEdit ? updateReview.fulfilled.match(result) : createReview.fulfilled.match(result)
    if (succeeded) navigate(paths.reviews)
  }

  return (
    <div className="mx-auto max-w-3xl">
      <p className="text-sm text-muted">
        <Link to={paths.reviews} className="font-semibold text-logo hover:underline">
          Reviews
        </Link>
        <span className="px-2">/</span>
        {isEdit ? 'Edit' : 'Add'}
      </p>
      <h2 className="mt-2 text-2xl font-semibold tracking-tight text-heading">
        {isEdit ? 'Edit review' : 'Add review'}
      </h2>
      <p className="mt-1 mb-6 text-sm text-muted">
        Save the student name, course name, rating, and review text shown on the site.
      </p>
      <ReviewForm
        key={review?.id || 'new'}
        initialValues={review}
        submitLabel={isEdit ? 'Save changes' : 'Add review'}
        loading={saving}
        error={saveError}
        onSubmit={handleSubmit}
      />
    </div>
  )
}
