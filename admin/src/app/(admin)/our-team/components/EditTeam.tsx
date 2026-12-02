'use client'

import React, { useState } from 'react'
import { toast } from 'react-toastify'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { DrawerShell, TeamForm, buildFormData, formFromTeam, validateForm } from './AddTeam'
import { ITeam, useUpdateTeamMutation } from '@/store/ourTeamApi'

const EditTeam = ({ item }: { item: ITeam }) => {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(() => formFromTeam(item))
  const [formKey, setFormKey] = useState(0)

  const [updateTeam, { isLoading }] = useUpdateTeamMutation()

  // always start from the latest saved values (discards cancelled edits)
  const openDrawer = () => {
    setForm(formFromTeam(item))
    setFormKey((k) => k + 1)
    setOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const error = validateForm(form, !!item.image)
    if (error) {
      toast.error(error)
      return
    }

    try {
      await updateTeam({ id: item._id, data: buildFormData(form) }).unwrap()

      toast.success('Team member updated successfully')
      setOpen(false)
    } catch (err: any) {
      toast.error(err?.data?.message || 'Something went wrong')
    }
  }

  return (
    <>
      <button type="button" className="btn btn-soft-dark d-flex align-items-center gap-2" onClick={openDrawer} aria-label="Edit team member">
        <IconifyIcon icon="solar:pen-2-broken" />
      </button>

      <DrawerShell
        open={open}
        title="Edit Team Member"
        onClose={() => setOpen(false)}
        onSubmit={handleSubmit}
        isLoading={isLoading}
        submitLabel="Update">
        <TeamForm key={formKey} form={form} setForm={setForm} disabled={isLoading} existingImage={item.image} />
      </DrawerShell>
    </>
  )
}

export default EditTeam
