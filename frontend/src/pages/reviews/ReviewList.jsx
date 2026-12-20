import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Alert from '@/components/common/Alert'
import Icon from '@/components/common/Icon'
import ConfirmDialog from '@/components/courses/ConfirmDialog'
import { paths } from '@/routes/paths'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { clearReviewFeedback, deleteReview, fetchReviews } from '@/store/slices/reviewsSlice'
import { formatDate } from '@/utils/format'

const PAGE_SIZE = 50

function stars(rating) {
  const value = Math.max(0, Math.min(5, Number(rating) || 0))
  return `${'★'.repeat(value)}${'☆'.repeat(5 - value)}`
}

export default function ReviewList() {
  const dispatch = useAppDispatch()
  const { items, pagination, status, request, error } = useAppSelector((state) => state.reviews)
  const [pendingDelete, setPendingDelete] = useState(null)
  const [page, setPage] = useState(1)
  const [query, setQuery] = useState('')
  const loading = status === 'loading' && request.startsWith('reviews/fetchAll')
  const deleting = status === 'loading' && request.startsWith('reviews/delete')

  useEffect(() => {
    dispatch(clearReviewFeedback())
    const timer = window.setTimeout(
      () => {
        dispatch(fetchReviews({ page, limit: PAGE_SIZE, search: query.trim() }))
      },
      query.trim() ? 300 : 0,
    )
    return () => window.clearTimeout(timer)
  }, [dispatch, page, query])

  async function handleDelete() {
    if (!pendingDelete) return
    const result = await dispatch(deleteReview(pendingDelete.id))
    setPendingDelete(null)
    if (deleteReview.fulfilled.match(result)) {
      dispatch(fetchReviews({ page, limit: PAGE_SIZE, search: query.trim() }))
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-logo">Institute</p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight text-heading">Reviews</h2>
          <p className="mt-1 text-sm text-muted">{pagination.total} reviews</p>
        </div>
        <Link
          to={paths.reviewNew}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-dark"
        >
          <Icon name="plus" className="h-4 w-4" />
          Add review
        </Link>
      </div>

      <label className="block w-full sm:max-w-sm">
        <span className="sr-only">Search reviews</span>
        <input
          value={query}
          placeholder="Search student, course, or review"
          className="h-11 w-full rounded-lg border border-line bg-white px-3 text-sm text-heading outline-none transition placeholder:text-muted/70 focus:border-logo focus:ring-4 focus:ring-logo/15"
          onChange={(event) => {
            setQuery(event.target.value)
            setPage(1)
          }}
        />
      </label>

      {error ? <Alert>{error}</Alert> : null}

      <section className="overflow-hidden rounded-2xl border border-line bg-white">
        {loading && !items.length ? (
          <div className="px-6 py-16 text-center">
            <h3 className="text-lg font-semibold text-heading">Loading reviews</h3>
            <p className="mt-1 text-sm text-muted">Fetching the latest list from the server.</p>
          </div>
        ) : items.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px] text-left text-sm">
              <thead className="bg-surface text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                <tr>
                  <th className="px-5 py-3 font-semibold">Student</th>
                  <th className="px-4 py-3 font-semibold">Course</th>
                  <th className="px-4 py-3 font-semibold">Rating</th>
                  <th className="px-4 py-3 font-semibold">Review</th>
                  <th className="px-4 py-3 font-semibold">Added</th>
                  <th className="px-5 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id} className="border-t border-line align-middle hover:bg-surface/70">
                    <td className="px-5 py-4 font-semibold text-heading">{item.reviewedBy}</td>
                    <td className="px-4 py-4 text-heading">{item.courseName}</td>
                    <td className="px-4 py-4 whitespace-nowrap text-logo" title={`${item.rating} of 5`}>
                      {stars(item.rating)}
                    </td>
                    <td className="max-w-sm px-4 py-4 text-muted">
                      <p className="line-clamp-2">{item.review}</p>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-heading">{formatDate(item.createdAt)}</td>
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <Link
                          to={paths.reviewEdit(item.id)}
                          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-line bg-white px-3 text-xs font-semibold text-heading hover:bg-surface"
                        >
                          <Icon name="pencil" className="h-3.5 w-3.5" />
                          Edit
                        </Link>
                        <button
                          type="button"
                          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-line bg-white px-3 text-xs font-semibold text-heading hover:bg-surface hover:text-red-600"
                          onClick={() => setPendingDelete(item)}
                        >
                          <Icon name="trash" className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="px-6 py-16 text-center">
            <h3 className="text-lg font-semibold text-heading">
              {query.trim() ? 'No reviews match this search' : 'No reviews yet'}
            </h3>
            <p className="mt-1 text-sm text-muted">
              {query.trim()
                ? 'Try another student name, course, or review text.'
                : 'Add a student review with rating and course name.'}
            </p>
          </div>
        )}
      </section>

      {pagination.totalPages > 1 ? (
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            disabled={!pagination.hasPreviousPage || loading}
            className="inline-flex h-10 items-center rounded-lg border border-line bg-white px-4 text-sm font-semibold text-heading hover:bg-surface disabled:cursor-not-allowed disabled:opacity-50"
            onClick={() => setPage((current) => Math.max(1, current - 1))}
          >
            Previous
          </button>
          <p className="text-sm text-muted">
            Page {pagination.page} of {pagination.totalPages}
          </p>
          <button
            type="button"
            disabled={!pagination.hasNextPage || loading}
            className="inline-flex h-10 items-center rounded-lg border border-line bg-white px-4 text-sm font-semibold text-heading hover:bg-surface disabled:cursor-not-allowed disabled:opacity-50"
            onClick={() => setPage((current) => current + 1)}
          >
            Next
          </button>
        </div>
      ) : null}

      {pendingDelete ? (
        <ConfirmDialog
          title="Delete this review?"
          description={`The review by ${pendingDelete.reviewedBy} will be removed.`}
          loading={deleting}
          onClose={() => {
            if (!deleting) setPendingDelete(null)
          }}
          onConfirm={handleDelete}
        />
      ) : null}
    </div>
  )
}
