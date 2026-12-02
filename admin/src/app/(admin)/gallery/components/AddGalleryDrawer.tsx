'use client'

import React, { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { GalleryStatus, IGallery, useCreateGalleryMutation } from '@/store/galleryApi'

// =====================================================
// Shared form code (also used by EditGalleryDrawer.tsx)
// =====================================================

export type GalleryFormState = {
  status: GalleryStatus
  img: File | null
  video: File | null
}

export const emptyForm = (): GalleryFormState => ({
  status: 'active',
  img: null,
  video: null,
})

export const formFromGallery = (g: IGallery): GalleryFormState => ({
  status: g.status ?? 'active',
  img: null,
  video: null,
})

// returns an error message, or null when valid
// hasExisting: the item already has an image or a video saved (edit mode)
export const validateForm = (f: GalleryFormState, hasExisting = false): string | null => {
  if (!f.img && !f.video && !hasExisting) return 'Please upload an image or a video'
  return null
}

export const buildFormData = (f: GalleryFormState): FormData => {
  const fd = new FormData()

  fd.append('status', f.status)
  if (f.img) fd.append('img', f.img)
  if (f.video) fd.append('video', f.video)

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
        width: 480,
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

  return kind === 'video' ? (
    <video
      key={src}
      src={src}
      controls
      muted
      playsInline
      preload="metadata"
      className="rounded border bg-light mt-2"
      style={{ height: 140, maxWidth: '100%' }}
    />
  ) : (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="Preview" className="rounded border bg-light mt-2" style={{ height: 140, maxWidth: '100%', objectFit: 'contain' }} />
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

export const GalleryForm = ({
  form,
  setForm,
  disabled,
  existingImg,
  existingVideo,
}: {
  form: GalleryFormState
  setForm: React.Dispatch<React.SetStateAction<GalleryFormState>>
  disabled?: boolean
  existingImg?: string
  existingVideo?: string
}) => {
  const set = (patch: Partial<GalleryFormState>) => setForm((p) => ({ ...p, ...patch }))

  return (
    <>
      <Section title="Media (upload an image, a video, or both)">
        <FileInput
          label="Image"
          accept="image/*"
          kind="image"
          file={form.img}
          existingUrl={existingImg}
          onChange={(f) => set({ img: f })}
          disabled={disabled}
        />
        <FileInput
          label="Video"
          accept="video/*"
          kind="video"
          file={form.video}
          existingUrl={existingVideo}
          onChange={(f) => set({ video: f })}
          disabled={disabled}
        />
      </Section>

      <Section title="Settings">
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
              aria-label="Toggle gallery status"
            />
          </div>
          <span className={`badge ${form.status === 'active' ? 'bg-success' : 'bg-danger'}`}>{form.status === 'active' ? 'Active' : 'Inactive'}</span>
        </div>
      </Section>
    </>
  )
}

// =====================================================
// AddGalleryDrawer component
// =====================================================

const AddGalleryDrawer = () => {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [formKey, setFormKey] = useState(0) // remounts the form so file inputs reset

  const [createGallery, { isLoading }] = useCreateGalleryMutation()

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const error = validateForm(form)
    if (error) {
      toast.error(error)
      return
    }

    try {
      await createGallery(buildFormData(form)).unwrap()

      toast.success('Gallery item created successfully')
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
        Add Gallery
      </button>

      <DrawerShell open={open} title="Add Gallery" onClose={() => setOpen(false)} onSubmit={handleSubmit} isLoading={isLoading} submitLabel="Add">
        <GalleryForm key={formKey} form={form} setForm={setForm} disabled={isLoading} />
      </DrawerShell>
    </>
  )
}

export default AddGalleryDrawer
