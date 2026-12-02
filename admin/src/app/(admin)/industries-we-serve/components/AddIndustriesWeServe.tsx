'use client'

import React, { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { IIndustriesWeServe, useCreateIndustriesWeServeMutation } from '@/store/IndustriesWeServeApi'

// =====================================================
// Shared form code (also used by EditIndustriesWeServe.tsx)
// =====================================================

type IndustryRow = { title: string; subTitle: string; img: string; file: File | null }

export type IndustriesFormState = {
  title: string
  subtitle: string
  shortdesc: string
  titleDesc: string
  industries: IndustryRow[]
}

const EMPTY_ROW: IndustryRow = { title: '', subTitle: '', img: '', file: null }

export const emptyForm = (): IndustriesFormState => ({
  title: '',
  subtitle: '',
  shortdesc: '',
  titleDesc: '',
  industries: [],
})

export const formFromItem = (s: IIndustriesWeServe): IndustriesFormState => ({
  title: s.title ?? '',
  subtitle: s.subtitle ?? '',
  shortdesc: s.shortdesc ?? '',
  titleDesc: s.titleDesc ?? '',
  industries: (s.industries ?? []).map((r) => ({ title: r.title, subTitle: r.subTitle, img: r.img, file: null })),
})

const t = (v: string) => v.trim()

// rows left completely empty are ignored
const rowEmpty = (r: IndustryRow) => !t(r.title) && !t(r.subTitle) && !r.img && !r.file
const cleanRows = (rows: IndustryRow[]) => rows.filter((r) => !rowEmpty(r))

// returns an error message, or null when valid
export const validateForm = (f: IndustriesFormState): string | null => {
  const required: [string, string][] = [
    [f.title, 'Title'],
    [f.subtitle, 'Sub-title'],
    [f.shortdesc, 'Short description'],
    [f.titleDesc, 'Title description'],
  ]
  for (const [value, label] of required) {
    if (!t(value)) return `${label} is required`
  }

  const rows = cleanRows(f.industries)
  for (let i = 0; i < rows.length; i++) {
    if (!t(rows[i].title) || !t(rows[i].subTitle)) return `Industry ${i + 1}: fill title and sub-title`
    if (!rows[i].file && !rows[i].img) return `Industry ${i + 1}: image is required`
  }

  return null
}

// Backend rule (assumed): industries WITHOUT an `img` URL take the uploaded
// `images` files in order (matches upload.array("images", 20)), so files are appended in row order.
export const buildFormData = (f: IndustriesFormState): FormData => {
  const fd = new FormData()

  fd.append('title', t(f.title))
  fd.append('subtitle', t(f.subtitle))
  fd.append('shortdesc', t(f.shortdesc))
  fd.append('titleDesc', t(f.titleDesc))

  const rows = cleanRows(f.industries)
  fd.append(
    'industries',
    JSON.stringify(
      rows.map((r) => (r.file ? { title: t(r.title), subTitle: t(r.subTitle) } : { title: t(r.title), subTitle: t(r.subTitle), img: r.img })),
    ),
  )
  rows.forEach((r) => {
    if (r.file) fd.append('images', r.file)
  })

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

export const IndustriesForm = ({
  form,
  setForm,
  disabled,
}: {
  form: IndustriesFormState
  setForm: React.Dispatch<React.SetStateAction<IndustriesFormState>>
  disabled?: boolean
}) => {
  const set = (patch: Partial<IndustriesFormState>) => setForm((p) => ({ ...p, ...patch }))

  const addRow = () => setForm((p) => ({ ...p, industries: [...p.industries, { ...EMPTY_ROW }] }))

  const removeRow = (i: number) => setForm((p) => ({ ...p, industries: p.industries.filter((_, idx) => idx !== i) }))

  const updateRow = (i: number, patch: Partial<IndustryRow>) =>
    setForm((p) => ({ ...p, industries: p.industries.map((r, idx) => (idx === i ? { ...r, ...patch } : r)) }))

  return (
    <>
      <Section title="Basic details">
        <Input label="Title *" value={form.title} onChange={(v) => set({ title: v })} disabled={disabled} />
        <Input label="Sub-title *" value={form.subtitle} onChange={(v) => set({ subtitle: v })} disabled={disabled} />
        <Input label="Short description *" value={form.shortdesc} onChange={(v) => set({ shortdesc: v })} disabled={disabled} multiline />
        <Input label="Title description *" value={form.titleDesc} onChange={(v) => set({ titleDesc: v })} disabled={disabled} multiline />
      </Section>

      <Section title="Industries">
        {form.industries.map((row, i) => (
          <RowCard key={i} index={i} onRemove={() => removeRow(i)} disabled={disabled}>
            <Input label="Title" value={row.title} onChange={(v) => updateRow(i, { title: v })} disabled={disabled} />
            <Input label="Sub-title" value={row.subTitle} onChange={(v) => updateRow(i, { subTitle: v })} disabled={disabled} />
            <ImageInput label="Image" file={row.file} existingUrl={row.img} onChange={(f) => updateRow(i, { file: f })} disabled={disabled} />
          </RowCard>
        ))}
        <AddRowButton label="Add industry" onClick={addRow} disabled={disabled} />
      </Section>
    </>
  )
}

// =====================================================
// AddIndustriesWeServe component
// =====================================================

const AddIndustriesWeServe = () => {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [formKey, setFormKey] = useState(0) // remounts the form so file inputs reset

  const [createItem, { isLoading }] = useCreateIndustriesWeServeMutation()

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const error = validateForm(form)
    if (error) {
      toast.error(error)
      return
    }

    try {
      await createItem(buildFormData(form)).unwrap()

      toast.success('Created successfully')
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
        Add Industries
      </button>

      <DrawerShell
        open={open}
        title="Add Industries We Serve"
        onClose={() => setOpen(false)}
        onSubmit={handleSubmit}
        isLoading={isLoading}
        submitLabel="Add">
        <IndustriesForm key={formKey} form={form} setForm={setForm} disabled={isLoading} />
      </DrawerShell>
    </>
  )
}

export default AddIndustriesWeServe
