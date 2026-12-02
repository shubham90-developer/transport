'use client'

import React, { useEffect, useMemo, useState } from 'react'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { toast } from 'react-toastify'
import { useCreateCareerMutation, type CareerStatus } from '@/store/careerApi'

// ---------- types ----------
export type CareerField = 'jobTitle' | 'location' | 'shortDesc' | 'jobPostedDate' | 'jobType' | 'role' | 'responsibility' | 'category'

export type CareerFormState = {
  jobTitle: string
  location: string
  shortDesc: string
  jobPostedDate: string
  jobType: string
  role: string
  responsibility: string
  category: string
  status: CareerStatus
}

// ---------- helpers ----------
export const JOB_TYPES = ['Full Time', 'Part Time', 'Contract', 'Internship', 'Remote']

export const emptyCareerForm = (): CareerFormState => ({
  jobTitle: '',
  location: '',
  shortDesc: '',
  jobPostedDate: '',
  jobType: '',
  role: '',
  responsibility: '',
  category: '',
  status: 'active',
})

// Date input needs YYYY-MM-DD; keeps the first 10 chars of an ISO string
const toDateInput = (value: unknown): string => {
  const str = String(value ?? '')
  return /^\d{4}-\d{2}-\d{2}/.test(str) ? str.slice(0, 10) : str
}

// Converts an API item into a safe form state (used by the Edit drawer)
export const toCareerForm = (item?: Record<string, any> | null): CareerFormState =>
  item
    ? {
        jobTitle: String(item.jobTitle ?? ''),
        location: String(item.location ?? ''),
        shortDesc: String(item.shortDesc ?? ''),
        jobPostedDate: toDateInput(item.jobPostedDate),
        jobType: String(item.jobType ?? ''),
        role: String(item.role ?? ''),
        responsibility: String(item.responsibility ?? ''),
        category: String(item.category ?? ''),
        status: item.status === 'inactive' ? 'inactive' : 'active',
      }
    : emptyCareerForm()

export const isCareerIncomplete = (form: CareerFormState) =>
  !form.jobTitle.trim() ||
  !form.location.trim() ||
  !form.shortDesc.trim() ||
  !form.jobPostedDate.trim() ||
  !form.jobType.trim() ||
  !form.role.trim() ||
  !form.responsibility.trim() ||
  !form.category.trim()

// Builds the multipart body. The file field name is "img" - change it if your multer field differs.
export const buildCareerFormData = (form: CareerFormState, imageFile: File | null) => {
  const fd = new FormData()
  fd.append('jobTitle', form.jobTitle.trim())
  fd.append('location', form.location.trim())
  fd.append('shortDesc', form.shortDesc.trim())
  fd.append('jobPostedDate', form.jobPostedDate.trim())
  fd.append('jobType', form.jobType.trim())
  fd.append('role', form.role.trim())
  fd.append('responsibility', form.responsibility.trim())
  fd.append('category', form.category.trim())
  fd.append('status', form.status)
  if (imageFile) fd.append('img', imageFile)
  return fd
}

// ---------- shared form fields ----------
type CareerFormFieldsProps = {
  form?: CareerFormState
  onChange: (field: CareerField, value: string) => void
  onStatusChange: (status: CareerStatus) => void
  imageFile: File | null
  onImageChange: (file: File | null) => void
  existingImg?: string
  submitted: boolean
}

export const CareerFormFields = ({
  form = emptyCareerForm(),
  onChange,
  onStatusChange,
  imageFile,
  onImageChange,
  existingImg = '',
  submitted,
}: CareerFormFieldsProps) => {
  // preview of the newly chosen file, falling back to the saved image
  const filePreview = useMemo(() => (imageFile ? URL.createObjectURL(imageFile) : ''), [imageFile])

  useEffect(() => {
    return () => {
      if (filePreview) URL.revokeObjectURL(filePreview)
    }
  }, [filePreview])

  const preview = filePreview || existingImg

  const invalid = (field: CareerField) => submitted && !form[field].trim()
  const imageInvalid = submitted && !preview

  // keep an existing job type selectable even if it is not in the default list
  const jobTypeOptions = form.jobType && !JOB_TYPES.includes(form.jobType) ? [...JOB_TYPES, form.jobType] : JOB_TYPES

  return (
    <>
      {/* JOB TITLE */}
      <div className="mb-3">
        <label className="form-label">
          Job Title<span className="text-danger ms-1">*</span>
        </label>
        <input
          type="text"
          className={`form-control ${invalid('jobTitle') ? 'is-invalid' : ''}`}
          placeholder="Enter job title"
          value={form.jobTitle}
          onChange={(e) => onChange('jobTitle', e.target.value)}
        />
      </div>

      {/* LOCATION */}
      <div className="mb-3">
        <label className="form-label">
          Location<span className="text-danger ms-1">*</span>
        </label>
        <input
          type="text"
          className={`form-control ${invalid('location') ? 'is-invalid' : ''}`}
          placeholder="Enter location"
          value={form.location}
          onChange={(e) => onChange('location', e.target.value)}
        />
      </div>

      {/* JOB TYPE + CATEGORY */}
      <div className="row">
        <div className="col-md-6 mb-3">
          <label className="form-label">
            Job Type<span className="text-danger ms-1">*</span>
          </label>
          <select
            className={`form-select ${invalid('jobType') ? 'is-invalid' : ''}`}
            value={form.jobType}
            onChange={(e) => onChange('jobType', e.target.value)}>
            <option value="">Select job type</option>
            {jobTypeOptions.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>

        <div className="col-md-6 mb-3">
          <label className="form-label">
            Category<span className="text-danger ms-1">*</span>
          </label>
          <input
            type="text"
            className={`form-control ${invalid('category') ? 'is-invalid' : ''}`}
            placeholder="Enter category"
            value={form.category}
            onChange={(e) => onChange('category', e.target.value)}
          />
        </div>
      </div>

      {/* POSTED DATE */}
      <div className="mb-3">
        <label className="form-label">
          Job Posted Date<span className="text-danger ms-1">*</span>
        </label>
        <input
          type="date"
          className={`form-control ${invalid('jobPostedDate') ? 'is-invalid' : ''}`}
          value={form.jobPostedDate}
          onChange={(e) => onChange('jobPostedDate', e.target.value)}
        />
      </div>

      {/* SHORT DESCRIPTION */}
      <div className="mb-3">
        <label className="form-label">
          Short Description<span className="text-danger ms-1">*</span>
        </label>
        <textarea
          rows={3}
          className={`form-control ${invalid('shortDesc') ? 'is-invalid' : ''}`}
          placeholder="Enter short description"
          value={form.shortDesc}
          onChange={(e) => onChange('shortDesc', e.target.value)}
        />
      </div>

      {/* ROLE */}
      <div className="mb-3">
        <label className="form-label">
          Role<span className="text-danger ms-1">*</span>
        </label>
        <textarea
          rows={4}
          className={`form-control ${invalid('role') ? 'is-invalid' : ''}`}
          placeholder="Enter role details"
          value={form.role}
          onChange={(e) => onChange('role', e.target.value)}
        />
      </div>

      {/* RESPONSIBILITY */}
      <div className="mb-3">
        <label className="form-label">
          Responsibility<span className="text-danger ms-1">*</span>
        </label>
        <textarea
          rows={4}
          className={`form-control ${invalid('responsibility') ? 'is-invalid' : ''}`}
          placeholder="Enter responsibilities"
          value={form.responsibility}
          onChange={(e) => onChange('responsibility', e.target.value)}
        />
      </div>

      {/* STATUS */}
      <div className="mb-3">
        <label className="form-label">Status</label>
        <select className="form-select" value={form.status} onChange={(e) => onStatusChange(e.target.value as CareerStatus)}>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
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
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="Preview" className="mt-2 border" style={{ width: 120, height: 120, objectFit: 'cover', borderRadius: 8 }} />
        )}
      </div>
    </>
  )
}

// ---------- drawer ----------
const AddCareer = () => {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState<CareerFormState>(emptyCareerForm)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [submitted, setSubmitted] = useState(false)

  const [createCareer, { isLoading: isCreating }] = useCreateCareerMutation()

  const handleChange = (field: CareerField, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleStatusChange = (status: CareerStatus) => {
    setForm((prev) => ({ ...prev, status }))
  }

  const resetForm = () => {
    setForm(emptyCareerForm())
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

    if (isCareerIncomplete(form) || !imageFile) {
      toast.error('All fields and an image are required')
      return
    }

    try {
      await createCareer(buildCareerFormData(form, imageFile)).unwrap()

      toast.success('Career created successfully')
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
        Add Career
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
          width: '560px',
          maxWidth: '100%',
          zIndex: 1050,
          transform: open ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform 0.3s ease',
          overflowY: 'auto',
        }}>
        {/* HEADER */}
        <div className="p-3 border-bottom bg-light d-flex justify-content-between align-items-center">
          <h5 className="mb-0 fw-bold">Add Career</h5>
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
            <CareerFormFields
              form={form}
              onChange={handleChange}
              onStatusChange={handleStatusChange}
              imageFile={imageFile}
              onImageChange={setImageFile}
              submitted={submitted}
            />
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

export default AddCareer
