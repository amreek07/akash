import { useEffect, useState } from 'react'
import Alert from '@/components/common/Alert'
import Button from '@/components/common/Button'
import TextArea from '@/components/common/TextArea'
import TextField from '@/components/common/TextField'
import ContentTabs from '@/components/content/ContentTabs'
import Logo from '@/components/common/Logo'
import { instituteName } from '@/constants/content'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { clearHomeFeedback, fetchHome, toHome, updateHome } from '@/store/slices/contentSlice'

const MAX_IMAGE_BYTES = 5 * 1024 * 1024

const requiredFields = [
  ['badgeText', 'Badge text is required.'],
  ['heading', 'Heading is required.'],
  ['description', 'Description is required.'],
  ['recognition', 'Recognition text is required.'],
  ['rating', 'Rating is required.'],
  ['scholarship', 'Scholarship text is required.'],
]

function ImagePicker({ label, value, emptyLabel, error, onChange }) {
  return (
    <div>
      <p className="mb-1.5 text-sm font-medium text-heading">{label}</p>
      <label className="flex min-h-40 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border border-dashed border-line bg-surface text-center">
        {value ? (
          <img src={value} alt="" className="max-h-56 w-full object-cover" />
        ) : (
          <span className="px-6 py-10 text-sm text-muted">{emptyLabel}</span>
        )}
        <input type="file" accept="image/*" className="sr-only" onChange={onChange} />
      </label>
      {error ? <p className="mt-1.5 text-xs text-red-600">{error}</p> : null}
      {value ? <p className="mt-2 text-xs text-muted">Choose another file to replace this image.</p> : null}
    </div>
  )
}

export default function GeneralContent() {
  const dispatch = useAppDispatch()
  const stored = useAppSelector((state) => state.content.general)
  const { homeStatus, homeRequest, homeError } = useAppSelector((state) => state.content)
  const [home, setHome] = useState(() => toHome(stored))
  const [logoFile, setLogoFile] = useState(null)
  const [heroImageFile, setHeroImageFile] = useState(null)
  const [errors, setErrors] = useState({})
  const [saved, setSaved] = useState(false)
  const loading = homeStatus === 'loading' && homeRequest.startsWith('content/fetchHome')
  const saving = homeStatus === 'loading' && homeRequest.startsWith('content/updateHome')
  const failed = homeStatus === 'failed' ? homeError : null

  useEffect(() => {
    dispatch(clearHomeFeedback())
    dispatch(fetchHome())
  }, [dispatch])

  useEffect(() => {
    setHome(toHome(stored))
    setLogoFile(null)
    setHeroImageFile(null)
    setErrors({})
  }, [stored])

  useEffect(() => {
    return () => {
      if (home.logo?.startsWith('blob:')) URL.revokeObjectURL(home.logo)
      if (home.heroImage?.startsWith('blob:')) URL.revokeObjectURL(home.heroImage)
    }
  }, [home.logo, home.heroImage])

  function update(field, value) {
    setHome((current) => ({ ...current, [field]: value }))
    setSaved(false)
  }

  function updateStat(id, field, value) {
    setHome((current) => ({
      ...current,
      stats: current.stats.map((stat) => (stat.id === id ? { ...stat, [field]: value } : stat)),
    }))
    setSaved(false)
  }

  function handleImage(field, setter) {
    return (event) => {
      const file = event.target.files?.[0]
      if (!file) return
      if (!file.type.startsWith('image/')) {
        setErrors((current) => ({ ...current, [field]: 'Choose an image file.' }))
        return
      }
      if (file.size > MAX_IMAGE_BYTES) {
        setErrors((current) => ({ ...current, [field]: 'Image must be 5MB or smaller.' }))
        return
      }
      if (home[field]?.startsWith('blob:')) URL.revokeObjectURL(home[field])
      setter(file)
      update(field, URL.createObjectURL(file))
      setErrors((current) => ({ ...current, [field]: '' }))
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = {}
    requiredFields.forEach(([field, message]) => {
      nextErrors[field] = String(home[field] || '').trim() ? '' : message
    })
    nextErrors.stats = home.stats.some((stat) => !stat.value.trim() || !stat.label.trim())
      ? 'Every stat needs a value and a label.'
      : ''
    setErrors(nextErrors)
    if (Object.values(nextErrors).some(Boolean)) return

    const formData = new FormData()
    requiredFields.forEach(([field]) => {
      formData.append(field, String(home[field] || '').trim())
    })
    formData.append('headingHighlight', String(home.headingHighlight || '').trim())
    formData.append(
      'stats',
      JSON.stringify(
        home.stats.map((stat) => ({
          id: stat.id,
          value: stat.value.trim(),
          label: stat.label.trim(),
        })),
      ),
    )
    if (logoFile) formData.append('logo', logoFile)
    if (heroImageFile) formData.append('heroImage', heroImageFile)

    const result = await dispatch(updateHome(formData))
    if (updateHome.fulfilled.match(result)) {
      setSaved(true)
      setLogoFile(null)
      setHeroImageFile(null)
    }
  }

  return (
    <div className="mx-auto max-w-6xl">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-logo">{instituteName}</p>
      <h2 className="mt-1 text-2xl font-semibold tracking-tight text-heading">Content</h2>
      <p className="mt-1 max-w-2xl text-sm text-muted">
        Home page hero, trust badges, and the stats banner.
      </p>
      <div className="mt-6">
        <ContentTabs active="Home" />
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-5">
        {loading ? <Alert tone="info">Loading home content.</Alert> : null}
        {failed ? <Alert>{failed}</Alert> : null}
        {saved ? <Alert tone="success">Home content saved.</Alert> : null}

        <section className="grid gap-5 rounded-2xl border border-line bg-white p-5 sm:p-6 lg:grid-cols-2">
          <ImagePicker
            label="Logo"
            value={home.logo}
            emptyLabel="Choose a logo image"
            error={errors.logo}
            onChange={handleImage('logo', setLogoFile)}
          />
          <ImagePicker
            label="Hero background"
            value={home.heroImage}
            emptyLabel="Choose the hero background image"
            error={errors.heroImage}
            onChange={handleImage('heroImage', setHeroImageFile)}
          />
        </section>

        <section className="space-y-4 rounded-2xl border border-line bg-white p-5 sm:p-6">
          <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-muted">Hero text</h3>
          <TextField
            label="Badge text"
            name="badgeText"
            value={home.badgeText}
            error={errors.badgeText}
            placeholder="Admissions Open 2026-27"
            onChange={(event) => update('badgeText', event.target.value)}
          />
          <TextField
            label="Heading"
            name="heading"
            value={home.heading}
            error={errors.heading}
            onChange={(event) => update('heading', event.target.value)}
          />
          <TextField
            label="Heading highlight"
            name="headingHighlight"
            value={home.headingHighlight}
            hint="Words shown in gold inside the heading."
            placeholder="Computer & University"
            onChange={(event) => update('headingHighlight', event.target.value)}
          />
          <TextArea
            label="Description"
            name="description"
            rows={4}
            value={home.description}
            error={errors.description}
            onChange={(event) => update('description', event.target.value)}
          />
        </section>

        <section className="grid gap-4 rounded-2xl border border-line bg-white p-5 sm:p-6 sm:grid-cols-3">
          <TextField
            label="Govt. Recognised"
            name="recognition"
            value={home.recognition}
            error={errors.recognition}
            placeholder="Govt. Recognised"
            onChange={(event) => update('recognition', event.target.value)}
          />
          <TextField
            label="Rating"
            name="rating"
            value={home.rating}
            error={errors.rating}
            placeholder="4.9 Google Rating"
            onChange={(event) => update('rating', event.target.value)}
          />
          <TextField
            label="Scholarship"
            name="scholarship"
            value={home.scholarship}
            error={errors.scholarship}
            placeholder="Scholarship Available"
            onChange={(event) => update('scholarship', event.target.value)}
          />
        </section>

        <section className="space-y-4 rounded-2xl border border-line bg-white p-5 sm:p-6">
          <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-muted">Stats banner</h3>
          {errors.stats ? <p className="text-xs text-red-600">{errors.stats}</p> : null}
          <div className="grid gap-4 sm:grid-cols-2">
            {home.stats.map((stat, index) => (
              <div key={stat.id} className="grid gap-3 rounded-xl border border-line bg-surface/40 p-4 sm:grid-cols-2">
                <TextField
                  label={`Value ${index + 1}`}
                  name={`stat-value-${stat.id}`}
                  value={stat.value}
                  placeholder="5000+"
                  onChange={(event) => updateStat(stat.id, 'value', event.target.value)}
                />
                <TextField
                  label={`Label ${index + 1}`}
                  name={`stat-label-${stat.id}`}
                  value={stat.label}
                  placeholder="Students Trained"
                  onChange={(event) => updateStat(stat.id, 'label', event.target.value)}
                />
              </div>
            ))}
          </div>
        </section>

        <div className="flex justify-end">
          <Button type="submit" loading={saving}>
            Save home
          </Button>
        </div>
      </form>

      <div className="mt-8">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-muted">Home preview</p>
        <div className="overflow-hidden rounded-2xl border border-line bg-ink text-white">
          <div
            className="relative min-h-[280px] bg-cover bg-center p-6 sm:p-8"
            style={
              home.heroImage
                ? { backgroundImage: `linear-gradient(90deg, rgba(15,35,70,.88), rgba(15,35,70,.45)), url(${home.heroImage})` }
                : { background: 'linear-gradient(90deg, #0f2346, #1a3a6b)' }
            }
          >
            <div className="mb-6">
              <Logo tone="light" image={home.logo} />
            </div>
            <p className="inline-flex rounded-full border border-gold/70 bg-white/10 px-3 py-1 text-xs font-semibold text-gold">
              {home.badgeText || 'Badge'}
            </p>
            <h3 className="mt-4 max-w-xl text-2xl font-semibold tracking-tight sm:text-3xl">
              {home.heading || 'Heading'}
            </h3>
            {home.headingHighlight ? (
              <p className="mt-1 text-sm font-semibold text-gold">Highlight: {home.headingHighlight}</p>
            ) : null}
            <p className="mt-3 max-w-xl text-sm leading-6 text-white/80">{home.description || 'Description'}</p>
            <div className="mt-5 flex flex-wrap gap-4 text-sm font-semibold text-white/90">
              <span>{home.recognition || 'Govt. Recognised'}</span>
              <span>{home.rating || 'Rating'}</span>
              <span>{home.scholarship || 'Scholarship'}</span>
            </div>
          </div>
          <div className="-mt-4 mx-4 mb-4 grid gap-3 rounded-2xl bg-white p-4 text-heading shadow-sm sm:grid-cols-4">
            {home.stats.map((stat) => (
              <div key={stat.id} className="min-w-0">
                <p className="text-xl font-semibold tracking-tight">{stat.value || '—'}</p>
                <p className="mt-1 text-xs text-muted">{stat.label || 'Label'}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
