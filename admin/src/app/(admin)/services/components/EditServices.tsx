'use client'

import React, { useState } from 'react'
import { toast } from 'react-toastify'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { IService, useUpdateServiceMutation } from '@/store/servicesApi'
import { DrawerShell, ServiceForm, buildFormData, formFromService, validateForm } from './AddServices'

const EditServices = ({ item }: { item: IService }) => {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(() => formFromService(item))
  const [formKey, setFormKey] = useState(0)

  const [updateService, { isLoading }] = useUpdateServiceMutation()

  // always start from the latest saved values (discards cancelled edits)
  const openDrawer = () => {
    setForm(formFromService(item))
    setFormKey((k) => k + 1)
    setOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const error = validateForm(form, { hasVector: !!item.vectorImg, hasImg: !!item.img })
    if (error) {
      toast.error(error)
      return
    }

    try {
      await updateService({ id: item._id, data: buildFormData(form) }).unwrap()

      toast.success('Service updated successfully')
      setOpen(false)
    } catch (err: any) {
      toast.error(err?.data?.message || 'Something went wrong')
    }
  }

  return (
    <>
      <button type="button" className="btn btn-soft-dark d-flex align-items-center gap-2" onClick={openDrawer} aria-label="Edit service">
        <IconifyIcon icon="solar:pen-2-broken" />
      </button>

      <DrawerShell open={open} title="Edit Service" onClose={() => setOpen(false)} onSubmit={handleSubmit} isLoading={isLoading} submitLabel="Update">
        <ServiceForm key={formKey} form={form} setForm={setForm} disabled={isLoading} existingVector={item.vectorImg} existingImg={item.img} />
      </DrawerShell>
    </>
  )
}

export default EditServices
