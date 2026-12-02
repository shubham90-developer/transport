'use client'

import React, { useState } from 'react'
import { toast } from 'react-toastify'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { IClients, useUpdateClientMutation } from '@/store/clientsApi'
import { ClientForm, DrawerShell, buildFormData, formFromClient, validateForm } from './AddClientsDrawer'

const EditClientsDrawer = ({ item }: { item: IClients }) => {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(() => formFromClient(item))
  const [formKey, setFormKey] = useState(0)

  const [updateClient, { isLoading }] = useUpdateClientMutation()

  // always start from the latest saved values (discards cancelled edits)
  const openDrawer = () => {
    setForm(formFromClient(item))
    setFormKey((k) => k + 1)
    setOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const error = validateForm(form, !!item.logo)
    if (error) {
      toast.error(error)
      return
    }

    try {
      await updateClient({ id: item._id, data: buildFormData(form) }).unwrap()

      toast.success('Client updated successfully')
      setOpen(false)
    } catch (err: any) {
      toast.error(err?.data?.message || 'Something went wrong')
    }
  }

  return (
    <>
      <button type="button" className="btn btn-soft-dark d-flex align-items-center gap-2" onClick={openDrawer} aria-label="Edit client">
        <IconifyIcon icon="solar:pen-2-broken" />
      </button>

      <DrawerShell open={open} title="Edit Client" onClose={() => setOpen(false)} onSubmit={handleSubmit} isLoading={isLoading} submitLabel="Update">
        <ClientForm key={formKey} form={form} setForm={setForm} disabled={isLoading} existingLogo={item.logo} />
      </DrawerShell>
    </>
  )
}

export default EditClientsDrawer
