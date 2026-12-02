'use client'

import React, { useState } from 'react'
import { toast } from 'react-toastify'
import IconifyIcon from '@/components/wrappers/IconifyIcon'

import { DrawerShell, IndustriesForm, buildFormData, formFromItem, validateForm } from './AddIndustriesWeServe'
import { IIndustriesWeServe, useUpdateIndustriesWeServeMutation } from '@/store/IndustriesWeServeApi'

const EditIndustriesWeServe = ({ item }: { item: IIndustriesWeServe }) => {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(() => formFromItem(item))
  const [formKey, setFormKey] = useState(0)

  const [updateItem, { isLoading }] = useUpdateIndustriesWeServeMutation()

  // always start from the latest saved values (discards cancelled edits)
  const openDrawer = () => {
    setForm(formFromItem(item))
    setFormKey((k) => k + 1)
    setOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const error = validateForm(form)
    if (error) {
      toast.error(error)
      return
    }

    try {
      await updateItem({ id: item._id, data: buildFormData(form) }).unwrap()

      toast.success('Updated successfully')
      setOpen(false)
    } catch (err: any) {
      toast.error(err?.data?.message || 'Something went wrong')
    }
  }

  return (
    <>
      <button type="button" className="btn btn-soft-dark d-flex align-items-center gap-2" onClick={openDrawer} aria-label="Edit industries">
        <IconifyIcon icon="solar:pen-2-broken" />
      </button>

      <DrawerShell
        open={open}
        title="Edit Industries We Serve"
        onClose={() => setOpen(false)}
        onSubmit={handleSubmit}
        isLoading={isLoading}
        submitLabel="Update">
        <IndustriesForm key={formKey} form={form} setForm={setForm} disabled={isLoading} />
      </DrawerShell>
    </>
  )
}

export default EditIndustriesWeServe
