'use client'

import React, { useEffect, useState } from 'react'
import { Card, CardBody, CardHeader, CardTitle } from 'react-bootstrap'
import { toast } from 'react-toastify'
import { useCreateSlidingTextMutation, useGetSlidingTextQuery, useUpdateSlidingTextMutation } from '@/store/slidingTextApi'

const SlidingText = () => {
  const { data: list, isLoading } = useGetSlidingTextQuery()
  const [createSlidingText, { isLoading: creating }] = useCreateSlidingTextMutation()
  const [updateSlidingText, { isLoading: updating }] = useUpdateSlidingTextMutation()

  // single document: use the first one if it exists
  const item = list?.[0]

  const [title, setTitle] = useState('')

  // sync the form with the saved document
  useEffect(() => {
    if (item) setTitle(item.title ?? '')
  }, [item])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!title.trim()) return toast.error('Title is required')

    try {
      const data = { title: title.trim() }

      if (item) {
        await updateSlidingText({ id: item._id, data }).unwrap()
        toast.success('Sliding text updated successfully')
      } else {
        await createSlidingText(data).unwrap()
        toast.success('Sliding text created successfully')
      }
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  if (isLoading) return <div>Loading...</div>

  const busy = creating || updating

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Card>
        <CardHeader>
          <CardTitle as="h4">Sliding Text</CardTitle>
        </CardHeader>

        <CardBody>
          <div className="mb-3">
            <label className="form-label">Title *</label>
            <input type="text" className="form-control" value={title} disabled={busy} onChange={(e) => setTitle(e.target.value)} />
          </div>

          <button type="submit" className="btn btn-primary w-100" disabled={busy}>
            {busy ? 'Please wait...' : item ? 'Update' : 'Create'}
          </button>
        </CardBody>
      </Card>
    </form>
  )
}

export default SlidingText
