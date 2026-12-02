'use client'

import React, { useState } from 'react'
import { toast } from 'react-toastify'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { IHomeBanner, useUpdateHomeBannerMutation } from '@/store/homeBanner'
import { BannerForm, DrawerShell, buildFormData, formFromBanner, validateForm } from './AddHomeDrawer'

const EditHomeBannerDrawer = ({ item }: { item: IHomeBanner }) => {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(() => formFromBanner(item))
  const [formKey, setFormKey] = useState(0)

  const [updateHomeBanner, { isLoading }] = useUpdateHomeBannerMutation()

  // always start from the latest saved values (discards cancelled edits)
  const openDrawer = () => {
    setForm(formFromBanner(item))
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
      await updateHomeBanner({ id: item._id, data: buildFormData(form) }).unwrap()

      toast.success('Banner updated successfully')
      setOpen(false)
    } catch (err: any) {
      toast.error(err?.data?.message || 'Something went wrong')
    }
  }

  return (
    <>
      <button type="button" className="btn btn-soft-dark d-flex align-items-center gap-2" onClick={openDrawer} aria-label="Edit home banner">
        <IconifyIcon icon="solar:pen-2-broken" />
      </button>

      <DrawerShell
        open={open}
        title="Edit Home Banner"
        onClose={() => setOpen(false)}
        onSubmit={handleSubmit}
        isLoading={isLoading}
        submitLabel="Update">
        <BannerForm key={formKey} form={form} setForm={setForm} disabled={isLoading} existingImage={item.bgImage} existingVideo={item.bgVideo} />
      </DrawerShell>
    </>
  )
}

export default EditHomeBannerDrawer
