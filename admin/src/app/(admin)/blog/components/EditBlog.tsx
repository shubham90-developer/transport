'use client'

import React, { useState } from 'react'
import { toast } from 'react-toastify'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { IBlog, useUpdateBlogMutation } from '@/store/blogApi'
import { BlogForm, DrawerShell, buildFormData, formFromBlog, validateForm } from './AddBlog'

const EditBlog = ({ item }: { item: IBlog }) => {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(() => formFromBlog(item))
  const [formKey, setFormKey] = useState(0)

  const [updateBlog, { isLoading }] = useUpdateBlogMutation()

  // always start from the latest saved values (discards cancelled edits)
  const openDrawer = () => {
    setForm(formFromBlog(item))
    setFormKey((k) => k + 1)
    setOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const error = validateForm(form, !!item.img)
    if (error) {
      toast.error(error)
      return
    }

    try {
      await updateBlog({ id: item._id, data: buildFormData(form) }).unwrap()

      toast.success('Blog updated successfully')
      setOpen(false)
    } catch (err: any) {
      toast.error(err?.data?.message || 'Something went wrong')
    }
  }

  return (
    <>
      <button type="button" className="btn btn-soft-dark d-flex align-items-center gap-2" onClick={openDrawer} aria-label="Edit blog">
        <IconifyIcon icon="solar:pen-2-broken" />
      </button>

      <DrawerShell open={open} title="Edit Blog" onClose={() => setOpen(false)} onSubmit={handleSubmit} isLoading={isLoading} submitLabel="Update">
        <BlogForm key={formKey} form={form} setForm={setForm} disabled={isLoading} existingImage={item.img} />
      </DrawerShell>
    </>
  )
}

export default EditBlog
