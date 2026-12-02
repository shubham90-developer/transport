'use client'

import React, { useEffect, useState } from 'react'
import { Card, CardBody, CardHeader, CardTitle, Col, Row } from 'react-bootstrap'
import { toast } from 'react-toastify'
import { useCreateWhyChooseUsMutation, useGetWhyChooseUsQuery, useUpdateWhyChooseUsMutation } from '@/store/whyChooseUsApi'
import type { IFeature } from '@/store/whyChooseUsApi'

type FormState = { title: string; subTitle: string; features: IFeature[] }

const emptyForm = (): FormState => ({ title: '', subTitle: '', features: [] })

const ImageInput = ({ existingUrl, onFile }: { existingUrl?: string; onFile: (file: File | null) => void }) => {
  const [preview, setPreview] = useState(existingUrl || '')

  useEffect(() => {
    return () => {
      if (preview.startsWith('blob:')) URL.revokeObjectURL(preview)
    }
  }, [preview])

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file')
      e.target.value = ''
      return
    }

    onFile(file)
    setPreview(URL.createObjectURL(file))
  }

  return (
    <div className="mb-3">
      <label className="form-label">Image *</label>
      <input type="file" accept="image/*" className="form-control" onChange={handleFile} />
      {preview && (
        <div className="border rounded p-2 bg-light mt-2" style={{ maxWidth: 320 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={preview} alt="Why choose us" style={{ width: '100%', height: 180, objectFit: 'contain' }} />
        </div>
      )}
    </div>
  )
}

const WhyUs = () => {
  const { data: list, isLoading } = useGetWhyChooseUsQuery()
  const [createWhyChooseUs, { isLoading: creating }] = useCreateWhyChooseUsMutation()
  const [updateWhyChooseUs, { isLoading: updating }] = useUpdateWhyChooseUsMutation()

  // single document: use the first one if it exists
  const item = list?.[0]

  const [form, setForm] = useState<FormState>(emptyForm)
  const [imageFile, setImageFile] = useState<File | null>(null)

  // sync the form with the saved document
  useEffect(() => {
    if (!item) return
    setForm({
      title: item.title ?? '',
      subTitle: item.subTitle ?? '',
      features: (item.features ?? []).map((f) => ({ icon: f.icon ?? '', title: f.title ?? '' })),
    })
    setImageFile(null)
  }, [item])

  const addFeature = () => setForm((p) => ({ ...p, features: [...p.features, { icon: '', title: '' }] }))
  const removeFeature = (i: number) => setForm((p) => ({ ...p, features: p.features.filter((_, idx) => idx !== i) }))
  const setFeature = (i: number, patch: Partial<IFeature>) =>
    setForm((p) => ({ ...p, features: p.features.map((f, idx) => (idx === i ? { ...f, ...patch } : f)) }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!form.title.trim()) return toast.error('Title is required')
    if (!form.subTitle.trim()) return toast.error('Sub-title is required')
    if (!imageFile && !item?.image) return toast.error('Image is required')

    // rows left completely empty are ignored; half-filled rows are errors
    const features = form.features.filter((f) => f.icon.trim() || f.title.trim())
    const bad = features.findIndex((f) => !f.icon.trim() || !f.title.trim())
    if (bad !== -1) return toast.error(`Feature ${bad + 1}: fill icon and title`)

    try {
      const data = new FormData()
      data.append('title', form.title.trim())
      data.append('subTitle', form.subTitle.trim())

      features.forEach((f, i) => {
        data.append(`features[${i}][icon]`, f.icon.trim())
        data.append(`features[${i}][title]`, f.title.trim())
      })

      if (imageFile) data.append('image', imageFile)

      if (item) {
        await updateWhyChooseUs({ id: item._id, data }).unwrap()
        toast.success('Why Choose Us updated successfully')
      } else {
        await createWhyChooseUs(data).unwrap()
        toast.success('Why Choose Us created successfully')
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
          <CardTitle as="h4">Why Choose Us</CardTitle>
        </CardHeader>

        <CardBody>
          {/* key remounts the input after each save so the picked file resets */}
          <ImageInput key={`${item?._id}-${item?.updatedAt}`} existingUrl={item?.image} onFile={setImageFile} />

          <Row>
            <Col md={6}>
              <div className="mb-3">
                <label className="form-label">Title *</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.title}
                  disabled={busy}
                  onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                />
              </div>
            </Col>
            <Col md={6}>
              <div className="mb-3">
                <label className="form-label">Sub-Title *</label>
                <input
                  type="text"
                  className="form-control"
                  value={form.subTitle}
                  disabled={busy}
                  onChange={(e) => setForm((p) => ({ ...p, subTitle: e.target.value }))}
                />
              </div>
            </Col>
          </Row>

          {/* FEATURES */}
          <div className="d-flex justify-content-between align-items-center mb-2">
            <h5 className="mb-0">Features</h5>
            <button type="button" className="btn btn-sm btn-outline-primary" onClick={addFeature} disabled={busy}>
              + Add feature
            </button>
          </div>

          {form.features.length === 0 && <p className="text-muted">No features added yet.</p>}

          {form.features.map((feature, i) => (
            <div key={i} className="border rounded p-3 mb-3">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <strong>Feature {i + 1}</strong>
                <button type="button" className="btn btn-sm btn-soft-danger" onClick={() => removeFeature(i)} disabled={busy}>
                  Remove
                </button>
              </div>

              <Row>
                <Col md={5}>
                  <label className="form-label">Icon</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. solar:shield-check-broken"
                    value={feature.icon}
                    disabled={busy}
                    onChange={(e) => setFeature(i, { icon: e.target.value })}
                  />
                </Col>
                <Col md={7}>
                  <label className="form-label">Title</label>
                  <input
                    type="text"
                    className="form-control"
                    value={feature.title}
                    disabled={busy}
                    onChange={(e) => setFeature(i, { title: e.target.value })}
                  />
                </Col>
              </Row>
            </div>
          ))}

          <button type="submit" className="btn btn-primary w-100 mt-3" disabled={busy}>
            {busy ? 'Please wait...' : item ? 'Update' : 'Create'}
          </button>
        </CardBody>
      </Card>
    </form>
  )
}

export default WhyUs
