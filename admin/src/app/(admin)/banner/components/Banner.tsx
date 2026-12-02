'use client'

import React, { useEffect, useState } from 'react'
import { Card, CardBody, CardHeader, CardTitle, Col, Row } from 'react-bootstrap'
import { toast } from 'react-toastify'
import { useCreateBannerMutation, useGetBannerQuery, useUpdateBannerMutation } from '@/store/bannerApi'

type FormState = { title: string; subtitle: string; quoteTitle: string }

const emptyForm = (): FormState => ({ title: '', subtitle: '', quoteTitle: '' })

const FIELDS: { name: keyof FormState; label: string }[] = [
  { name: 'title', label: 'Title' },
  { name: 'subtitle', label: 'Sub-Title' },
  { name: 'quoteTitle', label: 'Quote Title' },
]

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
          <img src={preview} alt="Banner preview" style={{ width: '100%', height: 160, objectFit: 'contain' }} />
        </div>
      )}
    </div>
  )
}

const Banner = () => {
  const { data: list, isLoading } = useGetBannerQuery()
  const [createBanner, { isLoading: creating }] = useCreateBannerMutation()
  const [updateBanner, { isLoading: updating }] = useUpdateBannerMutation()

  // single document: use the first one if it exists
  const item = list?.[0]

  const [form, setForm] = useState<FormState>(emptyForm)
  const [imgFile, setImgFile] = useState<File | null>(null)

  // sync the form with the saved document
  useEffect(() => {
    if (!item) return
    setForm({ title: item.title ?? '', subtitle: item.subtitle ?? '', quoteTitle: item.quoteTitle ?? '' })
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
        await updateBanner({ id: item._id, data }).unwrap()
        toast.success('Banner updated successfully')
      } else {
        await createBanner(data).unwrap()
        toast.success('Banner created successfully')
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
          <CardTitle as="h4">Banner</CardTitle>
        </CardHeader>

        <CardBody>
          <Row>
            {FIELDS.map(({ name, label }) => (
              <Col md={12} key={name}>
                <div className="mb-3">
                  <label className="form-label">{label} *</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form[name]}
                    disabled={busy}
                    onChange={(e) => setForm((p) => ({ ...p, [name]: e.target.value }))}
                  />
                </div>
              </Col>
            ))}

            <Col md={12}>
              {/* key remounts the input after each save so the picked file resets */}
              <ImageInput key={`${item?._id}-${item?.updatedAt}`} existingUrl={item?.img} onFile={setImgFile} />
            </Col>
          </Row>

          <button type="submit" className="btn btn-primary w-100 mt-2" disabled={busy}>
            {busy ? 'Please wait...' : item ? 'Update' : 'Create'}
          </button>
        </CardBody>
      </Card>
    </form>
  )
}

export default Banner
