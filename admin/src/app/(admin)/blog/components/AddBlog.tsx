'use client'

import React, { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { BlogStatus, IBlog, useCreateBlogMutation } from '@/store/blogApi'

// =====================================================
// Shared form code (also used by EditBlog.tsx)
// =====================================================

type TextName = 'title' | 'subtitle' | 'badge' | 'category' | 'shortDesc' | 'desc' | 'quote' | 'responsibility'

const TEXT_FIELDS: { name: TextName; label: string; area?: boolean }[] = [
  { name: 'title', label: 'Title' },
  { name: 'subtitle', label: 'Sub-title' },
  { name: 'badge', label: 'Badge' },
  { name: 'category', label: 'Category' },
  { name: 'shortDesc', label: 'Short description', area: true },
  { name: 'desc', label: 'Description', area: true },
  { name: 'quote', label: 'Quote', area: true },
  { name: 'responsibility', label: 'Responsibility', area: true },
]

export type BlogFormState = Record<TextName, string> & {
  status: BlogStatus
  img: File | null
}

export const emptyForm = (): BlogFormState => ({
  ...(Object.fromEntries(TEXT_FIELDS.map((f) => [f.name, ''])) as Record<TextName, string>),
  status: 'active',
  img: null,
})

export const formFromBlog = (b: IBlog): BlogFormState => ({
  ...(Object.fromEntries(TEXT_FIELDS.map((f) => [f.name, b[f.name] ?? ''])) as Record<TextName, string>),
  status: b.status ?? 'active',
  img: null,
})

// returns an error message, or null when valid
export const validateForm = (f: BlogFormState, hasImage: boolean): string | null => {
  const missing = TEXT_FIELDS.find(({ name }) => !f[name].trim())
  if (missing) return `${missing.label} is required`
  if (!f.img && !hasImage) return 'Image is required'
  return null
}

export const buildFormData = (f: BlogFormState): FormData => {
  const fd = new FormData()
  TEXT_FIELDS.forEach(({ name }) => fd.append(name, f[name].trim()))
  fd.append('status', f.status)
  if (f.img) fd.append('img', f.img)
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

// ---------- the form ----------

const ImagePreview = ({ file, url }: { file: File | null; url?: string }) => {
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
    <img src={src} alt="Preview" className="rounded border bg-light mt-2" style={{ height: 120, maxWidth: '100%', objectFit: 'contain' }} />
  )
}

export const BlogForm = ({
  form,
  setForm,
  disabled,
  existingImage,
}: {
  form: BlogFormState
  setForm: React.Dispatch<React.SetStateAction<BlogFormState>>
  disabled?: boolean
  existingImage?: string
}) => {
  const set = (patch: Partial<BlogFormState>) => setForm((p) => ({ ...p, ...patch }))

  return (
    <>
      <div className="mb-3">
        <label className="form-label fw-semibold mb-1">Image *</label>
        <input
          type="file"
          accept="image/*"
          className="form-control"
          disabled={disabled}
          onChange={(e) => set({ img: e.target.files?.[0] ?? null })}
        />
        <ImagePreview file={form.img} url={existingImage} />
      </div>

      {TEXT_FIELDS.map(({ name, label, area }) => (
        <div className="mb-3" key={name}>
          <label className="form-label fw-semibold mb-1">{label} *</label>
          {area ? (
            <textarea rows={3} className="form-control" value={form[name]} disabled={disabled} onChange={(e) => set({ [name]: e.target.value })} />
          ) : (
            <input type="text" className="form-control" value={form[name]} disabled={disabled} onChange={(e) => set({ [name]: e.target.value })} />
          )}
        </div>
      ))}

      <label className="form-label fw-semibold d-block mb-1">Status</label>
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
            aria-label="Toggle blog status"
          />
        </div>
        <span className={`badge ${form.status === 'active' ? 'bg-success' : 'bg-danger'}`}>{form.status === 'active' ? 'Active' : 'Inactive'}</span>
      </div>
    </>
  )
}

// =====================================================
// AddBlog component
// =====================================================

const AddBlog = () => {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [formKey, setFormKey] = useState(0) // remounts the form so the file input resets

  const [createBlog, { isLoading }] = useCreateBlogMutation()

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const error = validateForm(form, false)
    if (error) {
      toast.error(error)
      return
    }

    try {
      await createBlog(buildFormData(form)).unwrap()

      toast.success('Blog created successfully')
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
        Add Blog
      </button>

      <DrawerShell open={open} title="Add Blog" onClose={() => setOpen(false)} onSubmit={handleSubmit} isLoading={isLoading} submitLabel="Add">
        <BlogForm key={formKey} form={form} setForm={setForm} disabled={isLoading} />
      </DrawerShell>
    </>
  )
}

export default AddBlog
