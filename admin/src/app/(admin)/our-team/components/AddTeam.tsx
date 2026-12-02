'use client'

import React, { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { ITeam, TeamStatus, useCreateTeamMutation } from '@/store/ourTeamApi'

// =====================================================
// Shared form code (also used by EditTeam.tsx)
// =====================================================

export type TeamFormState = {
  name: string
  designation: string
  status: TeamStatus
  image: File | null
}

export const emptyForm = (): TeamFormState => ({ name: '', designation: '', status: 'active', image: null })

export const formFromTeam = (m: ITeam): TeamFormState => ({
  name: m.name ?? '',
  designation: m.designation ?? '',
  status: m.status ?? 'active',
  image: null,
})

// returns an error message, or null when valid
export const validateForm = (f: TeamFormState, hasImage: boolean): string | null => {
  if (!f.name.trim()) return 'Name is required'
  if (!f.designation.trim()) return 'Designation is required'
  if (!f.image && !hasImage) return 'Image is required'
  return null
}

export const buildFormData = (f: TeamFormState): FormData => {
  const fd = new FormData()
  fd.append('name', f.name.trim())
  fd.append('designation', f.designation.trim())
  fd.append('status', f.status)
  if (f.image) fd.append('image', f.image)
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
        width: 460,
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
    <img src={src} alt="Preview" className="rounded border bg-light mt-2" style={{ height: 120, maxWidth: '100%', objectFit: 'cover' }} />
  )
}

export const TeamForm = ({
  form,
  setForm,
  disabled,
  existingImage,
}: {
  form: TeamFormState
  setForm: React.Dispatch<React.SetStateAction<TeamFormState>>
  disabled?: boolean
  existingImage?: string
}) => {
  const set = (patch: Partial<TeamFormState>) => setForm((p) => ({ ...p, ...patch }))

  return (
    <>
      <div className="mb-3">
        <label className="form-label fw-semibold mb-1">Name *</label>
        <input type="text" className="form-control" value={form.name} disabled={disabled} onChange={(e) => set({ name: e.target.value })} />
      </div>

      <div className="mb-3">
        <label className="form-label fw-semibold mb-1">Designation *</label>
        <input
          type="text"
          className="form-control"
          value={form.designation}
          disabled={disabled}
          onChange={(e) => set({ designation: e.target.value })}
        />
      </div>

      <div className="mb-3">
        <label className="form-label fw-semibold mb-1">Image *</label>
        <input
          type="file"
          accept="image/*"
          className="form-control"
          disabled={disabled}
          onChange={(e) => set({ image: e.target.files?.[0] ?? null })}
        />
        <ImagePreview file={form.image} url={existingImage} />
      </div>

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
            aria-label="Toggle member status"
          />
        </div>
        <span className={`badge ${form.status === 'active' ? 'bg-success' : 'bg-danger'}`}>{form.status === 'active' ? 'Active' : 'Inactive'}</span>
      </div>
    </>
  )
}

// =====================================================
// AddTeam component
// =====================================================

const AddTeam = () => {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [formKey, setFormKey] = useState(0) // remounts the form so the file input resets

  const [createTeam, { isLoading }] = useCreateTeamMutation()

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const error = validateForm(form, false)
    if (error) {
      toast.error(error)
      return
    }

    try {
      await createTeam(buildFormData(form)).unwrap()

      toast.success('Team member added successfully')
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
        Add Member
      </button>

      <DrawerShell open={open} title="Add Team Member" onClose={() => setOpen(false)} onSubmit={handleSubmit} isLoading={isLoading} submitLabel="Add">
        <TeamForm key={formKey} form={form} setForm={setForm} disabled={isLoading} />
      </DrawerShell>
    </>
  )
}

export default AddTeam
