import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Alert from '@/components/common/Alert'
import Button from '@/components/common/Button'
import TextArea from '@/components/common/TextArea'
import TextField from '@/components/common/TextField'
import { courseApi } from '@/api/courseApi'
import { paths } from '@/routes/paths'

const emptyValues = {
  rating: 5,
  review: '',
  reviewedBy: '',
  courseName: '',
}

export default function ReviewForm({ initialValues, submitLabel, onSubmit, loading = false, error }) {
  const [values, setValues] = useState(() => ({
    ...emptyValues,
    ...initialValues,
    rating: Number(initialValues?.rating) || 5,
  }))
  const [errors, setErrors] = useState({})
  const [courseOptions, setCourseOptions] = useState([])
  const [coursesLoading, setCoursesLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const data = await courseApi.list({ page: 1, limit: 200 })
        const list = Array.isArray(data?.courses) ? data.courses : Array.isArray(data) ? data : []
        if (!cancelled) {
          setCourseOptions(
            list
              .map((course) => String(course.title || '').trim())
              .filter(Boolean)
              .filter((title, index, all) => all.indexOf(title) === index)
              .sort((a, b) => a.localeCompare(b)),
          )
        }
      } catch {
        if (!cancelled) setCourseOptions([])
      } finally {
        if (!cancelled) setCoursesLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  function update(field, value) {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: '' }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    const rating = Number(values.rating)
    const nextErrors = {
      reviewedBy: values.reviewedBy.trim() ? '' : 'Student name is required.',
      courseName: values.courseName.trim() ? '' : 'Course name is required.',
      rating: !Number.isInteger(rating) || rating < 1 || rating > 5 ? 'Rating must be between 1 and 5.' : '',
      review: values.review.trim() ? '' : 'Review is required.',
    }
    setErrors(nextErrors)
    if (Object.values(nextErrors).some(Boolean)) return

    onSubmit({
      reviewedBy: values.reviewedBy.trim(),
      courseName: values.courseName.trim(),
      rating,
      review: values.review.trim(),
    })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5 rounded-2xl border border-line bg-white p-5 sm:p-6">
      {error ? <Alert>{error}</Alert> : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          label="Reviewed by"
          name="reviewedBy"
          value={values.reviewedBy}
          error={errors.reviewedBy}
          placeholder="Student name"
          onChange={(event) => update('reviewedBy', event.target.value)}
        />

        <div>
          <label htmlFor="courseName" className="mb-1.5 block text-sm font-medium text-heading">
            Course name
          </label>
          <select
            id="courseName"
            name="courseName"
            value={values.courseName}
            className={`h-11 w-full rounded-lg border bg-white px-3 text-sm text-heading outline-none transition focus:border-logo focus:ring-4 focus:ring-logo/15 ${
              errors.courseName ? 'border-red-400' : 'border-line'
            }`}
            onChange={(event) => update('courseName', event.target.value)}
          >
            <option value="">{coursesLoading ? 'Loading courses…' : 'Select a course'}</option>
            {values.courseName && !courseOptions.includes(values.courseName) ? (
              <option value={values.courseName}>{values.courseName}</option>
            ) : null}
            {courseOptions.map((title) => (
              <option key={title} value={title}>
                {title}
              </option>
            ))}
          </select>
          {errors.courseName ? <p className="mt-1.5 text-xs text-red-600">{errors.courseName}</p> : null}
        </div>
      </div>

      <div>
        <label htmlFor="rating" className="mb-1.5 block text-sm font-medium text-heading">
          Rating
        </label>
        <select
          id="rating"
          name="rating"
          value={values.rating}
          className={`h-11 w-full max-w-xs rounded-lg border bg-white px-3 text-sm text-heading outline-none transition focus:border-logo focus:ring-4 focus:ring-logo/15 ${
            errors.rating ? 'border-red-400' : 'border-line'
          }`}
          onChange={(event) => update('rating', Number(event.target.value))}
        >
          {[5, 4, 3, 2, 1].map((value) => (
            <option key={value} value={value}>
              {value} {value === 1 ? 'star' : 'stars'}
            </option>
          ))}
        </select>
        {errors.rating ? <p className="mt-1.5 text-xs text-red-600">{errors.rating}</p> : null}
      </div>

      <TextArea
        label="Review"
        name="review"
        rows={5}
        value={values.review}
        error={errors.review}
        placeholder="What the student said about the course"
        onChange={(event) => update('review', event.target.value)}
      />

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <Button type="submit" loading={loading}>
          {submitLabel}
        </Button>
        <Link
          to={paths.reviews}
          className="inline-flex h-11 items-center justify-center rounded-lg border border-line bg-white px-4 text-sm font-semibold text-heading hover:bg-surface"
        >
          Cancel
        </Link>
      </div>
    </form>
  )
}
