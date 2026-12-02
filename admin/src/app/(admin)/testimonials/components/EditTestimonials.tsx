'use client'

import React, { useEffect, useState } from 'react'

import IconifyIcon from '@/components/wrappers/IconifyIcon'

import { toast } from 'react-toastify'

import { useGetTestimonialByIdQuery, useUpdateTestimonialMutation } from '@/store/testimonialsApi'
import {
  TestimonialFormFields,
  buildTestimonialFormData,
  emptyTestimonialForm,
  isTestimonialIncomplete,
  toTestimonialForm,
  type TestimonialField,
  type TestimonialFormState,
} from './AddTestimonials'

const EditTestimonials = ({ item }: any) => {
  const [open, setOpen] = useState(false)

  const [form, setForm] = useState<TestimonialFormState>(emptyTestimonialForm)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [submitted, setSubmitted] = useState(false)

  const { data: testimonialResponse, isLoading } = useGetTestimonialByIdQuery(item?._id, {
    skip: !item?._id,
  })

  const [updateTestimonial, { isLoading: isUpdating }] = useUpdateTestimonialMutation()

  const testimonialData = (testimonialResponse as any)?.data || testimonialResponse

  // load existing data
  useEffect(() => {
    if (!testimonialData) return
    setForm(toTestimonialForm(testimonialData))
    setImageFile(null)
  }, [testimonialData])

  const handleChange = (field: TestimonialField, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleOpen = () => {
    setSubmitted(false)
    setOpen(true)
  }

  const handleClose = () => {
    setOpen(false)
    setSubmitted(false)
    setImageFile(null)
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSubmitted(true)

    if (isTestimonialIncomplete(form)) {
      toast.error('All fields are required')
      return
    }

    try {
      // no new file chosen -> nothing is sent for "img" and the existing image stays
      await updateTestimonial({
        id: item._id,
        data: buildTestimonialFormData(form, imageFile),
      }).unwrap()

      toast.success('Testimonial updated successfully')
      handleClose()
    } catch (error: any) {
      console.error(error)
      toast.error(error?.data?.message || 'Failed to update testimonial')
    }
  }

  return (
    <>
      {/* OPEN BUTTON */}
      <button type="button" className="btn btn-soft-dark btn-sm d-flex align-items-center gap-2" onClick={handleOpen}>
        <IconifyIcon icon="solar:pen-2-broken" />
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
          <h5 className="mb-0 fw-bold">Edit Testimonial</h5>
          <button
            type="button"
            aria-label="Close"
            className="btn btn-sm btn-danger rounded-circle d-flex align-items-center justify-content-center"
            style={{ width: 32, height: 32 }}
            onClick={handleClose}>
            ✕
          </button>
        </div>

        {isLoading ? (
          <div className="p-5 text-center">
            <div className="spinner-border text-primary" />
            <div className="mt-2">Loading...</div>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="p-3">
              <TestimonialFormFields
                form={form}
                onChange={handleChange}
                imageFile={imageFile}
                onImageChange={setImageFile}
                existingImg={testimonialData?.img || item?.img || ''}
                submitted={submitted}
              />
            </div>

            {/* FOOTER */}
            <div className="p-3 border-top d-flex gap-2">
              <button type="button" className="btn btn-light w-100" onClick={handleClose} disabled={isUpdating}>
                Cancel
              </button>

              <button type="submit" className="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2" disabled={isUpdating}>
                {isUpdating ? (
                  <>
                    <span className="spinner-border spinner-border-sm" />
                    Updating...
                  </>
                ) : (
                  <>
                    <IconifyIcon icon="solar:diskette-broken" />
                    Update
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </>
  )
}

export default EditTestimonials
