'use client'

import React, { useEffect, useState } from 'react'
import { Card, CardBody, CardHeader, CardTitle, Col, Row } from 'react-bootstrap'
import { toast } from 'react-toastify'
import { useCreateGlobalFootprintMutation, useGetGlobalFootprintQuery, useUpdateGlobalFootprintMutation } from '@/store/globalFootprintApi'

type FieldName = 'title' | 'subtitle' | 'shortdesc' | 'country' | 'location' | 'headquarters' | 'ofcDesc'
type FormState = Record<FieldName, string>

const FIELDS: { name: FieldName; label: string; area?: boolean; half?: boolean }[] = [
  { name: 'title', label: 'Title', half: true },
  { name: 'subtitle', label: 'Sub-Title', half: true },
  { name: 'shortdesc', label: 'Short Description', area: true },
  { name: 'country', label: 'Country', half: true },
  { name: 'location', label: 'Location', half: true },
  { name: 'headquarters', label: 'Headquarters', half: true },
  { name: 'ofcDesc', label: 'Office Description', area: true },
]

const emptyForm = (): FormState => Object.fromEntries(FIELDS.map((f) => [f.name, ''])) as FormState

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
          <img src={preview} alt="Global footprint preview" style={{ width: '100%', height: 160, objectFit: 'contain' }} />
        </div>
      )}
    </div>
  )
}

const GlobalFootprint = () => {
  const { data: list, isLoading } = useGetGlobalFootprintQuery()
  const [createItem, { isLoading: creating }] = useCreateGlobalFootprintMutation()
  const [updateItem, { isLoading: updating }] = useUpdateGlobalFootprintMutation()

  // single document: use the first one if it exists
  const item = list?.[0]

  const [form, setForm] = useState<FormState>(emptyForm)
  const [imgFile, setImgFile] = useState<File | null>(null)

  // sync the form with the saved document
  useEffect(() => {
    if (!item) return
    setForm(Object.fromEntries(FIELDS.map((f) => [f.name, item[f.name] ?? ''])) as FormState)
    setImgFile(null)
  }, [item])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const missing = FIELDS.find(({ name }) => !form[name].trim())
    if (missing) return toast.error(`${missing.label} is required`)
    if (!imgFile && !item?.img) return toast.error('Image is required')

    try {
      const data = new FormData()
      FIELDS.forEach(({ name }) => data.append(name, form[name].trim()))
      if (imgFile) data.append('img', imgFile)

      if (item) {
        await updateItem({ id: item._id, data }).unwrap()
        toast.success('Global Footprint updated successfully')
      } else {
        await createItem(data).unwrap()
        toast.success('Global Footprint created successfully')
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
          <CardTitle as="h4">Global Footprint</CardTitle>
        </CardHeader>

        <CardBody>
          {/* key remounts the input after each save so the picked file resets */}
          <ImageInput key={`${item?._id}-${item?.updatedAt}`} existingUrl={item?.img} onFile={setImgFile} />

          <Row>
            {FIELDS.map(({ name, label, area, half }) => (
              <Col md={half ? 6 : 12} key={name}>
                <div className="mb-3">
                  <label className="form-label">{label} *</label>
                  {area ? (
                    <textarea
                      rows={3}
                      className="form-control"
                      value={form[name]}
                      disabled={busy}
                      onChange={(e) => setForm((p) => ({ ...p, [name]: e.target.value }))}
                    />
                  ) : (
                    <input
                      type="text"
                      className="form-control"
                      value={form[name]}
                      disabled={busy}
                      onChange={(e) => setForm((p) => ({ ...p, [name]: e.target.value }))}
                    />
                  )}
                </div>
              </Col>
            ))}
          </Row>

          <button type="submit" className="btn btn-primary w-100 mt-2" disabled={busy}>
            {busy ? 'Please wait...' : item ? 'Update' : 'Create'}
          </button>
        </CardBody>
      </Card>
    </form>
  )
}

export default GlobalFootprint
