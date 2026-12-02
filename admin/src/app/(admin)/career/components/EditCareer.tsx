'use client'

import React, { useEffect, useState } from 'react'

import IconifyIcon from '@/components/wrappers/IconifyIcon'

import { toast } from 'react-toastify'

import { useUpdateCareerMutation, type CareerStatus } from '@/store/careerApi'
import {
  CareerFormFields,
  buildCareerFormData,
  emptyCareerForm,
  isCareerIncomplete,
  toCareerForm,
  type CareerField,
  type CareerFormState,
} from './AddCareer'

const EditCareer = ({ item }: any) => {
  const [open, setOpen] = useState(false)

  const [form, setForm] = useState<CareerFormState>(emptyCareerForm)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [submitted, setSubmitted] = useState(false)

  const [updateCareer, { isLoading: isUpdating }] = useUpdateCareerMutation()

  // fill the form from the list item (re-syncs after a refetch)
  useEffect(() => {
    if (!item) return
    setForm(toCareerForm(item))
    setImageFile(null)
  }, [item])

  const handleChange = (field: CareerField, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleStatusChange = (status: CareerStatus) => {
    setForm((prev) => ({ ...prev, status }))
  }

  const handleOpen = () => {
    setForm(toCareerForm(item))
    setImageFile(null)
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

    if (isCareerIncomplete(form)) {
      toast.error('All fields are required')
      return
    }

    try {
      // no new file chosen -> nothing is sent for "img" and the existing image stays
      await updateCareer({
        id: item._id,
        data: buildCareerFormData(form, imageFile),
      }).unwrap()

      toast.success('Career updated successfully')
      handleClose()
    } catch (error: any) {
      console.error(error)
      toast.error(error?.data?.message || 'Failed to update career')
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
          width: '560px',
          maxWidth: '100%',
          zIndex: 1050,
          transform: open ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform 0.3s ease',
          overflowY: 'auto',
        }}>
        {/* HEADER */}
        <div className="p-3 border-bottom bg-light d-flex justify-content-between align-items-center">
          <h5 className="mb-0 fw-bold">Edit Career</h5>
          <button
            type="button"
            aria-label="Close"
            className="btn btn-sm btn-danger rounded-circle d-flex align-items-center justify-content-center"
            style={{ width: 32, height: 32 }}
            onClick={handleClose}>
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="p-3">
            <CareerFormFields
              form={form}
              onChange={handleChange}
              onStatusChange={handleStatusChange}
              imageFile={imageFile}
              onImageChange={setImageFile}
              existingImg={item?.img || ''}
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
      </div>
    </>
  )
}

export default EditCareer
