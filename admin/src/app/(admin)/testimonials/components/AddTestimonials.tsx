'use client'

import React, { useEffect, useMemo, useState } from 'react'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { toast } from 'react-toastify'
import { useCreateTestimonialMutation } from '@/store/testimonialsApi'

// ---------- types ----------
export type TestimonialField = 'clientName' | 'designation' | 'desc' | 'rating'

export type TestimonialFormState = {
  clientName: string
  designation: string
  desc: string
  rating: string
}

// ---------- helpers ----------
export const RATINGS = ['1', '2', '3', '4', '5']

export const emptyTestimonialForm = (): TestimonialFormState => ({
  clientName: '',
  designation: '',
  desc: '',
  rating: '5',
})

// Converts an API item into a safe form state (used by the Edit drawer)
export const toTestimonialForm = (item?: Partial<Record<TestimonialField, unknown>> | null): TestimonialFormState =>
  item
    ? {
        clientName: String(item.clientName ?? ''),
        designation: String(item.designation ?? ''),
        desc: String(item.desc ?? ''),
        rating: String(item.rating ?? '5'),
      }
    : emptyTestimonialForm()

// Image is required on create; on edit it is only required when there is no existing image
export const isTestimonialIncomplete = (form: TestimonialFormState) =>
  !form.clientName.trim() || !form.designation.trim() || !form.desc.trim() || !form.rating.trim()

// Builds the multipart body. The file field name is "img" - change it if your multer field differs.
export const buildTestimonialFormData = (form: TestimonialFormState, imageFile: File | null) => {
  const fd = new FormData()
  fd.append('clientName', form.clientName.trim())
  fd.append('designation', form.designation.trim())
  fd.append('desc', form.desc.trim())
  fd.append('rating', form.rating.trim())
  if (imageFile) fd.append('img', imageFile)
  return fd
}

// ---------- shared form fields ----------
type TestimonialFormFieldsProps = {
  form?: TestimonialFormState
  onChange: (field: TestimonialField, value: string) => void
  imageFile: File | null
  onImageChange: (file: File | null) => void
  existingImg?: string
  submitted: boolean
}

export const TestimonialFormFields = ({
  form = emptyTestimonialForm(),
  onChange,
  imageFile,
  onImageChange,
  existingImg = '',
  submitted,
}: TestimonialFormFieldsProps) => {
  // preview of the newly chosen file, falling back to the saved image
  const filePreview = useMemo(() => (imageFile ? URL.createObjectURL(imageFile) : ''), [imageFile])

  useEffect(() => {
    return () => {
      if (filePreview) URL.revokeObjectURL(filePreview)
    }
  }, [filePreview])

  const preview = filePreview || existingImg

  const nameInvalid = submitted && !form.clientName.trim()
  const designationInvalid = submitted && !form.designation.trim()
  const descInvalid = submitted && !form.desc.trim()
  const imageInvalid = submitted && !preview

  return (
    <>
      {/* CLIENT NAME */}
      <div className="mb-3">
        <label className="form-label">
          Client Name<span className="text-danger ms-1">*</span>
        </label>
        <input
          type="text"
          className={`form-control ${nameInvalid ? 'is-invalid' : ''}`}
          placeholder="Enter client name"
          value={form.clientName}
          onChange={(e) => onChange('clientName', e.target.value)}
        />
      </div>

      {/* DESIGNATION */}
      <div className="mb-3">
        <label className="form-label">
          Designation<span className="text-danger ms-1">*</span>
        </label>
        <input
          type="text"
          className={`form-control ${designationInvalid ? 'is-invalid' : ''}`}
          placeholder="Enter designation"
          value={form.designation}
          onChange={(e) => onChange('designation', e.target.value)}
        />
      </div>

      {/* DESCRIPTION */}
      <div className="mb-3">
        <label className="form-label">
          Description<span className="text-danger ms-1">*</span>
        </label>
        <textarea
          rows={5}
          className={`form-control ${descInvalid ? 'is-invalid' : ''}`}
          placeholder="Enter testimonial text"
          value={form.desc}
          onChange={(e) => onChange('desc', e.target.value)}
        />
      </div>

      {/* RATING */}
      <div className="mb-3">
        <label className="form-label">
          Rating<span className="text-danger ms-1">*</span>
        </label>
        <select className="form-select" value={form.rating} onChange={(e) => onChange('rating', e.target.value)}>
          {RATINGS.map((r) => (
            <option key={r} value={r}>
              {r} / 5
            </option>
          ))}
        </select>
      </div>

      {/* IMAGE */}
      <div className="mb-3">
        <label className="form-label">
          Image<span className="text-danger ms-1">*</span>
        </label>
        <input
          type="file"
          accept="image/*"
          className={`form-control ${imageInvalid ? 'is-invalid' : ''}`}
          onChange={(e) => onImageChange(e.target.files?.[0] ?? null)}
        />

        {preview && (
          <img src={preview} alt="Preview" className="mt-2 border" style={{ width: 96, height: 96, objectFit: 'cover', borderRadius: '50%' }} />
        )}
      </div>
    </>
  )
}

// ---------- drawer ----------
const AddTestimonials = () => {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState<TestimonialFormState>(emptyTestimonialForm)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [submitted, setSubmitted] = useState(false)

  const [createTestimonial, { isLoading: isCreating }] = useCreateTestimonialMutation()

  const handleChange = (field: TestimonialField, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const resetForm = () => {
    setForm(emptyTestimonialForm())
    setImageFile(null)
    setSubmitted(false)
  }

  const handleClose = () => {
    setOpen(false)
    resetForm()
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSubmitted(true)

    if (isTestimonialIncomplete(form) || !imageFile) {
      toast.error('All fields and an image are required')
      return
    }

    try {
      await createTestimonial(buildTestimonialFormData(form, imageFile)).unwrap()

      toast.success('Testimonial created successfully')
      handleClose()
    } catch (error: any) {
      console.error(error)
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  return (
    <>
      {/* OPEN BUTTON */}
      <button type="button" className="btn btn-primary d-flex align-items-center gap-2" onClick={() => setOpen(true)}>
        <IconifyIcon icon="solar:add-circle-broken" />
        Add Testimonial
      </button>

      {/* OVERLAY */}
      {open && (
        <div className="position-fixed top-0 start-0 w-100 h-100" style={{ background: 'rgba(0,0,0,0.5)', zIndex: 1040 }} onClick={handleClose} />
      )}

      {/* DRAWER */}
      <div
        aria-hidden={!open}
        className="position-fixed top-0 end-0 bg-white h-100 shadow-lg"
        style={{
          width: '520px',
          maxWidth: '100%',
          zIndex: 1050,
          transform: open ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform 0.3s ease',
          overflowY: 'auto',
        }}>
        {/* HEADER */}
        <div className="p-3 border-bottom bg-light d-flex justify-content-between align-items-center">
          <h5 className="mb-0 fw-bold">Add Testimonial</h5>
          <button
            type="button"
            aria-label="Close"
            className="btn btn-sm btn-danger rounded-circle d-flex align-items-center justify-content-center"
            style={{ width: 32, height: 32 }}
            onClick={handleClose}>
            ✕
          </button>
        </div>

        {/* FORM */}
        <form onSubmit={handleSubmit}>
          <div className="p-3">
            <TestimonialFormFields form={form} onChange={handleChange} imageFile={imageFile} onImageChange={setImageFile} submitted={submitted} />
          </div>

          {/* FOOTER */}
          <div className="p-3 border-top d-flex gap-2">
            <button type="button" className="btn btn-light w-100" onClick={handleClose} disabled={isCreating}>
              Cancel
            </button>

            <button type="submit" className="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2" disabled={isCreating}>
              {isCreating ? (
                <>
                  <span className="spinner-border spinner-border-sm" />
                  Adding...
                </>
              ) : (
                <>
                  <IconifyIcon icon="solar:diskette-broken" />
                  Add
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </>
  )
}

export default AddTestimonials
