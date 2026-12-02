'use client'

import React, { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { HomeBannerStatus, IHomeBanner, useCreateHomeBannerMutation } from '@/store/homeBanner'

// =====================================================
// Shared form code (also used by EditHomeBannerDrawer.tsx)
// =====================================================

type StatRow = { value: string; label: string }

export type BannerFormState = {
  eyebrow: string
  line1: string
  highlightWord: string // title.highlight
  line2: string
  subTitle: string
  highlight: string
  shortDesc: string
  cta: string
  ctaNote: string
  order: string
  status: HomeBannerStatus
  stats: StatRow[]
  bgImage: File | null
  bgVideo: File | null
}

export const emptyForm = (): BannerFormState => ({
  eyebrow: '',
  line1: '',
  highlightWord: '',
  line2: '',
  subTitle: '',
  highlight: '',
  shortDesc: '',
  cta: '',
  ctaNote: '',
  order: '0',
  status: 'active',
  stats: [],
  bgImage: null,
  bgVideo: null,
})

export const formFromBanner = (b: IHomeBanner): BannerFormState => ({
  eyebrow: b.eyebrow ?? '',
  line1: b.title?.line1 ?? '',
  highlightWord: b.title?.highlight ?? '',
  line2: b.title?.line2 ?? '',
  subTitle: b.subTitle ?? '',
  highlight: b.highlight ?? '',
  shortDesc: b.shortDesc ?? '',
  cta: b.cta ?? '',
  ctaNote: b.ctaNote ?? '',
  order: String(b.order ?? 0),
  status: b.status ?? 'active',
  stats: (b.stats ?? []).map((s) => ({ value: s.value, label: s.label })),
  bgImage: null,
  bgVideo: null,
})

const t = (v: string) => v.trim()
const cleanStats = (rows: StatRow[]) => rows.filter((r) => t(r.value) || t(r.label))

// returns an error message, or null when valid
export const validateForm = (f: BannerFormState): string | null => {
  const required: [string, string][] = [
    [f.eyebrow, 'Eyebrow'],
    [f.line1, 'Title line 1'],
    [f.highlightWord, 'Title highlight'],
    [f.line2, 'Title line 2'],
    [f.subTitle, 'Sub-title'],
    [f.highlight, 'Highlight'],
    [f.shortDesc, 'Short description'],
    [f.cta, 'CTA'],
  ]
  for (const [value, label] of required) {
    if (!t(value)) return `${label} is required`
  }

  const order = Number(f.order)
  if (f.order.trim() === '' || !Number.isInteger(order) || order < 0) return 'Order must be a whole number (0 or more)'

  const stats = cleanStats(f.stats)
  for (let i = 0; i < stats.length; i++) {
    if (!t(stats[i].value) || !t(stats[i].label)) return `Stat ${i + 1}: fill value and label`
  }

  return null
}

// Nested fields use bracket keys (multer -> { title: { line1, ... }, stats: [{ value, label }] })
export const buildFormData = (f: BannerFormState): FormData => {
  const fd = new FormData()

  fd.append('eyebrow', t(f.eyebrow))
  fd.append('title[line1]', t(f.line1))
  fd.append('title[highlight]', t(f.highlightWord))
  fd.append('title[line2]', t(f.line2))
  fd.append('subTitle', t(f.subTitle))
  fd.append('highlight', t(f.highlight))
  fd.append('shortDesc', t(f.shortDesc))
  fd.append('cta', t(f.cta))
  if (t(f.ctaNote)) fd.append('ctaNote', t(f.ctaNote))
  fd.append('order', String(Number(f.order)))
  fd.append('status', f.status)

  cleanStats(f.stats).forEach((s, i) => {
    fd.append(`stats[${i}][value]`, t(s.value))
    fd.append(`stats[${i}][label]`, t(s.label))
  })

  if (f.bgImage) fd.append('bgImage', f.bgImage)
  if (f.bgVideo) fd.append('bgVideo', f.bgVideo)

  return fd
}

// ---------- drawer shell ----------

export const DrawerShell = ({
  open,
  title,
  onClose,
  onSubmit,
  isLoading,
  submitLabel,
  children,
}: {
  open: boolean
  title: string
  onClose: () => void
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void
  isLoading: boolean
  submitLabel: string
  children: React.ReactNode
}) => (
  <>
    {open && <div className="position-fixed top-0 start-0 w-100 h-100" style={{ background: 'rgba(0,0,0,0.5)', zIndex: 1040 }} onClick={onClose} />}

    <div
      className="position-fixed top-0 end-0 bg-white h-100 shadow-lg d-flex flex-column"
      style={{
        width: 560,
        maxWidth: '100%',
        zIndex: 1050,
        transform: open ? 'translateX(0)' : 'translateX(100%)',
        transition: 'transform 0.3s ease',
      }}>
      <div className="p-3 border-bottom bg-light d-flex justify-content-between align-items-center">
        <h5 className="mb-0 fw-bold">{title}</h5>
        <button
          type="button"
          className="btn btn-sm btn-danger rounded-circle d-flex align-items-center justify-content-center"
          style={{ width: 32, height: 32 }}
          onClick={onClose}
          aria-label="Close drawer">
          ✕
        </button>
      </div>

      <form onSubmit={onSubmit} noValidate className="d-flex flex-column grow" style={{ minHeight: 0 }}>
        <div className="p-3 grow" style={{ overflowY: 'auto' }}>
          {children}
        </div>

        <div className="p-3 border-top d-flex gap-2">
          <button type="button" className="btn btn-light w-100" onClick={onClose} disabled={isLoading}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2" disabled={isLoading}>
            <IconifyIcon icon="solar:diskette-broken" />
            {isLoading ? 'Saving...' : submitLabel}
          </button>
        </div>
      </form>
    </div>
  </>
)

// ---------- small pieces ----------

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="border rounded-3 mb-3 overflow-hidden">
    <div className="px-3 py-2 bg-light border-bottom fw-bold text-uppercase" style={{ fontSize: 12, letterSpacing: 0.6 }}>
      {title}
    </div>
    <div className="p-3">{children}</div>
  </div>
)

const Input = ({
  label,
  value,
  onChange,
  disabled,
  placeholder,
  multiline = false,
  type = 'text',
}: {
  label: string
  value: string
  onChange: (v: string) => void
  disabled?: boolean
  placeholder?: string
  multiline?: boolean
  type?: 'text' | 'number'
}) => (
  <div className="mb-3">
    <label className="form-label fw-semibold mb-1">{label}</label>
    {multiline ? (
      <textarea
        rows={3}
        className="form-control"
        value={value}
        placeholder={placeholder}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
      />
    ) : (
      <input
        type={type}
        min={type === 'number' ? 0 : undefined}
        className="form-control"
        value={value}
        placeholder={placeholder}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
      />
    )}
  </div>
)

const isVideoUrl = (url: string) => url.includes('/video/upload/') || /\.(mp4|webm|mov|ogg)(\?.*)?$/i.test(url)

const MediaPreview = ({ file, url, kind }: { file: File | null; url?: string; kind: 'image' | 'video' }) => {
  const [objectUrl, setObjectUrl] = useState('')

  useEffect(() => {
    if (!file) {
      setObjectUrl('')
      return
    }
    const u = URL.createObjectURL(file)
    setObjectUrl(u)
    return () => URL.revokeObjectURL(u)
  }, [file])

  const src = objectUrl || url
  if (!src) return null

  const asVideo = kind === 'video' || isVideoUrl(src)

  return asVideo ? (
    <video
      key={src}
      src={src}
      controls
      muted
      playsInline
      preload="metadata"
      className="rounded border bg-light mt-2"
      style={{ height: 120, maxWidth: '100%' }}
    />
  ) : (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="Preview" className="rounded border bg-light mt-2" style={{ height: 120, maxWidth: '100%', objectFit: 'contain' }} />
  )
}

const FileInput = ({
  label,
  accept,
  kind,
  file,
  existingUrl,
  onChange,
  disabled,
}: {
  label: string
  accept: string
  kind: 'image' | 'video'
  file: File | null
  existingUrl?: string
  onChange: (f: File | null) => void
  disabled?: boolean
}) => (
  <div className="mb-3">
    <label className="form-label fw-semibold mb-1">{label}</label>
    <input type="file" accept={accept} className="form-control" disabled={disabled} onChange={(e) => onChange(e.target.files?.[0] ?? null)} />
    <MediaPreview file={file} url={existingUrl} kind={kind} />
  </div>
)

// ---------- the form ----------

export const BannerForm = ({
  form,
  setForm,
  disabled,
  existingImage,
  existingVideo,
}: {
  form: BannerFormState
  setForm: React.Dispatch<React.SetStateAction<BannerFormState>>
  disabled?: boolean
  existingImage?: string
  existingVideo?: string
}) => {
  const set = (patch: Partial<BannerFormState>) => setForm((p) => ({ ...p, ...patch }))

  const addStat = () => setForm((p) => ({ ...p, stats: [...p.stats, { value: '', label: '' }] }))
  const removeStat = (i: number) => setForm((p) => ({ ...p, stats: p.stats.filter((_, idx) => idx !== i) }))
  const updateStat = (i: number, patch: Partial<StatRow>) =>
    setForm((p) => ({ ...p, stats: p.stats.map((s, idx) => (idx === i ? { ...s, ...patch } : s)) }))

  return (
    <>
      <Section title="Content">
        <Input label="Eyebrow *" value={form.eyebrow} onChange={(v) => set({ eyebrow: v })} disabled={disabled} />
        <Input label="Title line 1 *" value={form.line1} onChange={(v) => set({ line1: v })} disabled={disabled} />
        <Input label="Title highlight *" value={form.highlightWord} onChange={(v) => set({ highlightWord: v })} disabled={disabled} />
        <Input label="Title line 2 *" value={form.line2} onChange={(v) => set({ line2: v })} disabled={disabled} />
        <Input label="Sub-title *" value={form.subTitle} onChange={(v) => set({ subTitle: v })} disabled={disabled} />
        <Input label="Highlight *" value={form.highlight} onChange={(v) => set({ highlight: v })} disabled={disabled} />
        <Input label="Short description *" value={form.shortDesc} onChange={(v) => set({ shortDesc: v })} disabled={disabled} multiline />
      </Section>

      <Section title="Call to action">
        <Input label="CTA *" value={form.cta} onChange={(v) => set({ cta: v })} disabled={disabled} />
        <Input label="CTA note (optional)" value={form.ctaNote} onChange={(v) => set({ ctaNote: v })} disabled={disabled} />
      </Section>

      <Section title="Stats">
        {form.stats.map((row, i) => (
          <div key={i} className="border rounded-3 p-3 mb-3 bg-light-subtle">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span className="fw-bold" style={{ fontSize: 13 }}>
                #{i + 1}
              </span>
              <button
                type="button"
                className="btn btn-soft-danger btn-sm"
                onClick={() => removeStat(i)}
                disabled={disabled}
                aria-label={`Remove stat ${i + 1}`}>
                <IconifyIcon icon="solar:trash-bin-minimalistic-2-bold" />
              </button>
            </div>
            <Input label="Value" value={row.value} onChange={(v) => updateStat(i, { value: v })} disabled={disabled} placeholder="e.g. 500+" />
            <Input
              label="Label"
              value={row.label}
              onChange={(v) => updateStat(i, { label: v })}
              disabled={disabled}
              placeholder="e.g. Happy Clients"
            />
          </div>
        ))}
        <button type="button" className="btn btn-outline-primary btn-sm d-flex align-items-center gap-1" onClick={addStat} disabled={disabled}>
          <IconifyIcon icon="solar:add-circle-broken" />
          Add stat
        </button>
      </Section>

      <Section title="Background">
        <FileInput
          label="Background image (optional)"
          accept="image/*"
          kind="image"
          file={form.bgImage}
          existingUrl={existingImage}
          onChange={(f) => set({ bgImage: f })}
          disabled={disabled}
        />
        <FileInput
          label="Background video (optional)"
          accept="video/*"
          kind="video"
          file={form.bgVideo}
          existingUrl={existingVideo}
          onChange={(f) => set({ bgVideo: f })}
          disabled={disabled}
        />
      </Section>

      <Section title="Settings">
        <Input label="Order *" type="number" value={form.order} onChange={(v) => set({ order: v })} disabled={disabled} />

        <label className="form-label fw-semibold d-block mb-1">Banner status</label>
        <div className="d-flex align-items-center gap-3">
          <div className="form-check form-switch mb-0">
            <input
              className="form-check-input"
              type="checkbox"
              role="switch"
              checked={form.status === 'active'}
              onChange={() => set({ status: form.status === 'active' ? 'inactive' : 'active' })}
              disabled={disabled}
              style={{ width: 46, height: 24, cursor: 'pointer' }}
              aria-label="Toggle banner status"
            />
          </div>
          <span className={`badge ${form.status === 'active' ? 'bg-success' : 'bg-danger'}`}>{form.status === 'active' ? 'Active' : 'Inactive'}</span>
        </div>
      </Section>
    </>
  )
}

// =====================================================
// AddHomeDrawer component
// =====================================================

const AddHomeDrawer = () => {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [formKey, setFormKey] = useState(0) // remounts the form so file inputs reset

  const [createHomeBanner, { isLoading }] = useCreateHomeBannerMutation()

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const error = validateForm(form)
    if (error) {
      toast.error(error)
      return
    }

    try {
      await createHomeBanner(buildFormData(form)).unwrap()

      toast.success('Home Banner created successfully')
      setOpen(false)
      setForm(emptyForm())
      setFormKey((k) => k + 1)
    } catch (err: any) {
      toast.error(err?.data?.message || 'Something went wrong')
    }
  }

  return (
    <>
      <button type="button" className="btn btn-primary d-flex align-items-center gap-2" onClick={() => setOpen(true)}>
        <IconifyIcon icon="solar:add-circle-broken" />
        Add Home Banner
      </button>

      <DrawerShell open={open} title="Add Home Banner" onClose={() => setOpen(false)} onSubmit={handleSubmit} isLoading={isLoading} submitLabel="Add">
        <BannerForm key={formKey} form={form} setForm={setForm} disabled={isLoading} />
      </DrawerShell>
    </>
  )
}

export default AddHomeDrawer
