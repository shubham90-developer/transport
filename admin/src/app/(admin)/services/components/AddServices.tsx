'use client'

import React, { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { IService, useCreateServiceMutation } from '@/store/servicesApi'

// =====================================================
// Shared form code (also used by EditServices.tsx)
// =====================================================

type KeyPointRow = { icon: string; title: string; subtitle: string }
type IncludeRow = { title: string; subtitle: string; img: string; file: File | null }
type PlaceRow = { title: string }
type HowRow = { icon: string; title: string; subtitle: string }
type ArrayKey = 'keyPoints' | 'whatsInclude' | 'places' | 'howItWorks'

export type ServiceFormState = {
  icon: string
  title: string
  subtitle: string
  shortdesc: string
  desc: string
  vectorFile: File | null
  imgFile: File | null
  keyPoints: KeyPointRow[]
  whatsInclude: IncludeRow[]
  placeTitle: string
  placeSubTitle: string
  places: PlaceRow[]
  howItWorkTitle: string
  howItWorkSubTitle: string
  howItWorks: HowRow[]
}

const EMPTY_ROWS = {
  keyPoints: { icon: '', title: '', subtitle: '' } as KeyPointRow,
  whatsInclude: { title: '', subtitle: '', img: '', file: null } as IncludeRow,
  places: { title: '' } as PlaceRow,
  howItWorks: { icon: '', title: '', subtitle: '' } as HowRow,
}

export const emptyForm = (): ServiceFormState => ({
  icon: '',
  title: '',
  subtitle: '',
  shortdesc: '',
  desc: '',
  vectorFile: null,
  imgFile: null,
  keyPoints: [],
  whatsInclude: [],
  placeTitle: '',
  placeSubTitle: '',
  places: [],
  howItWorkTitle: '',
  howItWorkSubTitle: '',
  howItWorks: [],
})

export const formFromService = (s: IService): ServiceFormState => ({
  icon: s.icon ?? '',
  title: s.title ?? '',
  subtitle: s.subtitle ?? '',
  shortdesc: s.shortdesc ?? '',
  desc: s.desc ?? '',
  vectorFile: null,
  imgFile: null,
  keyPoints: (s.keyPoints ?? []).map((r) => ({ icon: r.icon, title: r.title, subtitle: r.subtitle })),
  whatsInclude: (s.whatsInclude ?? []).map((r) => ({ title: r.title, subtitle: r.subtitle, img: r.img, file: null })),
  placeTitle: s.placeTitle ?? '',
  placeSubTitle: s.placeSubTitle ?? '',
  places: (s.places ?? []).map((r) => ({ title: r.title })),
  howItWorkTitle: s.howItWorkTitle ?? '',
  howItWorkSubTitle: s.howItWorkSubTitle ?? '',
  howItWorks: (s.howItWorks ?? []).map((r) => ({ icon: r.icon, title: r.title, subtitle: r.subtitle })),
})

const t = (v: string) => v.trim()

// rows left completely empty are ignored
const rowEmpty = (row: Record<string, unknown>) => Object.values(row).every((v) => (typeof v === 'string' ? !t(v) : !v))
const cleanRows = <T extends Record<string, unknown>>(rows: T[]) => rows.filter((r) => !rowEmpty(r))

// returns an error message, or null when valid
export const validateForm = (f: ServiceFormState, opts: { hasVector: boolean; hasImg: boolean }): string | null => {
  const required: [string, string][] = [
    [f.icon, 'Icon'],
    [f.title, 'Title'],
    [f.subtitle, 'Sub-title'],
    [f.shortdesc, 'Short description'],
    [f.desc, 'Description'],
    [f.placeTitle, 'Places title'],
    [f.placeSubTitle, 'Places sub-title'],
    [f.howItWorkTitle, 'How it works title'],
    [f.howItWorkSubTitle, 'How it works sub-title'],
  ]
  for (const [value, label] of required) {
    if (!t(value)) return `${label} is required`
  }

  if (!f.vectorFile && !opts.hasVector) return 'Vector image is required'
  if (!f.imgFile && !opts.hasImg) return 'Main image is required'

  const kp = cleanRows(f.keyPoints)
  for (let i = 0; i < kp.length; i++) {
    if (!t(kp[i].icon) || !t(kp[i].title) || !t(kp[i].subtitle)) return `Key point ${i + 1}: fill icon, title and sub-title`
  }

  const inc = cleanRows(f.whatsInclude)
  for (let i = 0; i < inc.length; i++) {
    if (!t(inc[i].title) || !t(inc[i].subtitle)) return `What's included ${i + 1}: fill title and sub-title`
    if (!inc[i].file && !inc[i].img) return `What's included ${i + 1}: image is required`
  }

  const pl = cleanRows(f.places)
  for (let i = 0; i < pl.length; i++) {
    if (!t(pl[i].title)) return `Place ${i + 1}: title is required`
  }

  const hw = cleanRows(f.howItWorks)
  for (let i = 0; i < hw.length; i++) {
    if (!t(hw[i].icon) || !t(hw[i].title) || !t(hw[i].subtitle)) return `How it works ${i + 1}: fill icon, title and sub-title`
  }

  return null
}

// Backend rule: whatsInclude items WITHOUT an `img` URL take the uploaded
// `whatsIncludeImages` files in order, so files are appended in row order.
export const buildFormData = (f: ServiceFormState): FormData => {
  const fd = new FormData()

  fd.append('icon', t(f.icon))
  fd.append('title', t(f.title))
  fd.append('subtitle', t(f.subtitle))
  fd.append('shortdesc', t(f.shortdesc))
  fd.append('desc', t(f.desc))
  fd.append('placeTitle', t(f.placeTitle))
  fd.append('placeSubTitle', t(f.placeSubTitle))
  fd.append('howItWorkTitle', t(f.howItWorkTitle))
  fd.append('howItWorkSubTitle', t(f.howItWorkSubTitle))

  const trim = (r: Record<string, string>) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v.trim()]))

  fd.append('keyPoints', JSON.stringify(cleanRows(f.keyPoints).map(trim)))
  fd.append('places', JSON.stringify(cleanRows(f.places).map(trim)))
  fd.append('howItWorks', JSON.stringify(cleanRows(f.howItWorks).map(trim)))

  const include = cleanRows(f.whatsInclude)
  fd.append(
    'whatsInclude',
    JSON.stringify(
      include.map((r) => (r.file ? { title: t(r.title), subtitle: t(r.subtitle) } : { title: t(r.title), subtitle: t(r.subtitle), img: r.img })),
    ),
  )
  include.forEach((r) => {
    if (r.file) fd.append('whatsIncludeImages', r.file)
  })

  if (f.vectorFile) fd.append('vectorImg', f.vectorFile)
  if (f.imgFile) fd.append('img', f.imgFile)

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
        width: 680,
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

      <form onSubmit={onSubmit} noValidate className="d-flex flex-column flex-grow-1" style={{ minHeight: 0 }}>
        <div className="p-3 flex-grow-1" style={{ overflowY: 'auto' }}>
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
}: {
  label: string
  value: string
  onChange: (v: string) => void
  disabled?: boolean
  placeholder?: string
  multiline?: boolean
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
        type="text"
        className="form-control"
        value={value}
        placeholder={placeholder}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
      />
    )}
  </div>
)

const FilePreview = ({ file, url }: { file: File | null; url?: string }) => {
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

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="Preview" className="rounded border bg-light mt-2" style={{ height: 90, maxWidth: '100%', objectFit: 'contain' }} />
  )
}

const ImageInput = ({
  label,
  file,
  existingUrl,
  onChange,
  disabled,
}: {
  label: string
  file: File | null
  existingUrl?: string
  onChange: (f: File | null) => void
  disabled?: boolean
}) => (
  <div className="mb-3">
    <label className="form-label fw-semibold mb-1">{label}</label>
    <input type="file" accept="image/*" className="form-control" disabled={disabled} onChange={(e) => onChange(e.target.files?.[0] ?? null)} />
    <FilePreview file={file} url={existingUrl} />
  </div>
)

const RowCard = ({ index, onRemove, disabled, children }: { index: number; onRemove: () => void; disabled?: boolean; children: React.ReactNode }) => (
  <div className="border rounded-3 p-3 mb-3 bg-light-subtle">
    <div className="d-flex justify-content-between align-items-center mb-2">
      <span className="fw-bold" style={{ fontSize: 13 }}>
        #{index + 1}
      </span>
      <button type="button" className="btn btn-soft-danger btn-sm" onClick={onRemove} disabled={disabled} aria-label={`Remove item ${index + 1}`}>
        <IconifyIcon icon="solar:trash-bin-minimalistic-2-bold" />
      </button>
    </div>
    {children}
  </div>
)

const AddRowButton = ({ label, onClick, disabled }: { label: string; onClick: () => void; disabled?: boolean }) => (
  <button type="button" className="btn btn-outline-primary btn-sm d-flex align-items-center gap-1" onClick={onClick} disabled={disabled}>
    <IconifyIcon icon="solar:add-circle-broken" />
    {label}
  </button>
)

// ---------- the form ----------

export const ServiceForm = ({
  form,
  setForm,
  disabled,
  existingVector,
  existingImg,
}: {
  form: ServiceFormState
  setForm: React.Dispatch<React.SetStateAction<ServiceFormState>>
  disabled?: boolean
  existingVector?: string
  existingImg?: string
}) => {
  const set = (patch: Partial<ServiceFormState>) => setForm((p) => ({ ...p, ...patch }))

  const addRow = (key: ArrayKey) => setForm((p) => ({ ...p, [key]: [...(p[key] as any[]), { ...EMPTY_ROWS[key] }] }))

  const removeRow = (key: ArrayKey, i: number) => setForm((p) => ({ ...p, [key]: (p[key] as any[]).filter((_, idx) => idx !== i) }))

  const updateRow = (key: ArrayKey, i: number, patch: Record<string, unknown>) =>
    setForm((p) => ({ ...p, [key]: (p[key] as any[]).map((r, idx) => (idx === i ? { ...r, ...patch } : r)) }))

  return (
    <>
      <Section title="Basic details">
        <Input
          label="Icon *"
          value={form.icon}
          onChange={(v) => set({ icon: v })}
          disabled={disabled}
          placeholder="e.g. solar:case-minimalistic-bold-duotone"
        />
        <Input label="Title *" value={form.title} onChange={(v) => set({ title: v })} disabled={disabled} />
        <Input label="Sub-title *" value={form.subtitle} onChange={(v) => set({ subtitle: v })} disabled={disabled} />
        <Input label="Short description *" value={form.shortdesc} onChange={(v) => set({ shortdesc: v })} disabled={disabled} multiline />
        <Input label="Description *" value={form.desc} onChange={(v) => set({ desc: v })} disabled={disabled} multiline />
      </Section>

      <Section title="Images">
        <ImageInput
          label="Vector image *"
          file={form.vectorFile}
          existingUrl={existingVector}
          onChange={(f) => set({ vectorFile: f })}
          disabled={disabled}
        />
        <ImageInput label="Main image *" file={form.imgFile} existingUrl={existingImg} onChange={(f) => set({ imgFile: f })} disabled={disabled} />
      </Section>

      <Section title="Key points">
        {form.keyPoints.map((row, i) => (
          <RowCard key={i} index={i} onRemove={() => removeRow('keyPoints', i)} disabled={disabled}>
            <Input label="Icon" value={row.icon} onChange={(v) => updateRow('keyPoints', i, { icon: v })} disabled={disabled} />
            <Input label="Title" value={row.title} onChange={(v) => updateRow('keyPoints', i, { title: v })} disabled={disabled} />
            <Input label="Sub-title" value={row.subtitle} onChange={(v) => updateRow('keyPoints', i, { subtitle: v })} disabled={disabled} />
          </RowCard>
        ))}
        <AddRowButton label="Add key point" onClick={() => addRow('keyPoints')} disabled={disabled} />
      </Section>

      <Section title="What's included">
        {form.whatsInclude.map((row, i) => (
          <RowCard key={i} index={i} onRemove={() => removeRow('whatsInclude', i)} disabled={disabled}>
            <Input label="Title" value={row.title} onChange={(v) => updateRow('whatsInclude', i, { title: v })} disabled={disabled} />
            <Input label="Sub-title" value={row.subtitle} onChange={(v) => updateRow('whatsInclude', i, { subtitle: v })} disabled={disabled} />
            <ImageInput
              label="Image"
              file={row.file}
              existingUrl={row.img}
              onChange={(f) => updateRow('whatsInclude', i, { file: f })}
              disabled={disabled}
            />
          </RowCard>
        ))}
        <AddRowButton label="Add item" onClick={() => addRow('whatsInclude')} disabled={disabled} />
      </Section>

      <Section title="Places">
        <Input label="Places title *" value={form.placeTitle} onChange={(v) => set({ placeTitle: v })} disabled={disabled} />
        <Input label="Places sub-title *" value={form.placeSubTitle} onChange={(v) => set({ placeSubTitle: v })} disabled={disabled} />
        {form.places.map((row, i) => (
          <RowCard key={i} index={i} onRemove={() => removeRow('places', i)} disabled={disabled}>
            <Input label="Place" value={row.title} onChange={(v) => updateRow('places', i, { title: v })} disabled={disabled} />
          </RowCard>
        ))}
        <AddRowButton label="Add place" onClick={() => addRow('places')} disabled={disabled} />
      </Section>

      <Section title="How it works">
        <Input label="How it works title *" value={form.howItWorkTitle} onChange={(v) => set({ howItWorkTitle: v })} disabled={disabled} />
        <Input label="How it works sub-title *" value={form.howItWorkSubTitle} onChange={(v) => set({ howItWorkSubTitle: v })} disabled={disabled} />
        {form.howItWorks.map((row, i) => (
          <RowCard key={i} index={i} onRemove={() => removeRow('howItWorks', i)} disabled={disabled}>
            <Input label="Icon" value={row.icon} onChange={(v) => updateRow('howItWorks', i, { icon: v })} disabled={disabled} />
            <Input label="Title" value={row.title} onChange={(v) => updateRow('howItWorks', i, { title: v })} disabled={disabled} />
            <Input label="Sub-title" value={row.subtitle} onChange={(v) => updateRow('howItWorks', i, { subtitle: v })} disabled={disabled} />
          </RowCard>
        ))}
        <AddRowButton label="Add step" onClick={() => addRow('howItWorks')} disabled={disabled} />
      </Section>
    </>
  )
}

// =====================================================
// AddServices component
// =====================================================

const AddServices = () => {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [formKey, setFormKey] = useState(0) // remounts the form so file inputs reset

  const [createService, { isLoading }] = useCreateServiceMutation()

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const error = validateForm(form, { hasVector: false, hasImg: false })
    if (error) {
      toast.error(error)
      return
    }

    try {
      await createService(buildFormData(form)).unwrap()

      toast.success('Service created successfully')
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
        Add Service
      </button>

      <DrawerShell open={open} title="Add Service" onClose={() => setOpen(false)} onSubmit={handleSubmit} isLoading={isLoading} submitLabel="Add">
        <ServiceForm key={formKey} form={form} setForm={setForm} disabled={isLoading} />
      </DrawerShell>
    </>
  )
}

export default AddServices
