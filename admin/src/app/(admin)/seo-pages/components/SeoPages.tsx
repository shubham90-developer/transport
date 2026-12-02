'use client'

import React, { useEffect, useState } from 'react'
import { Accordion, Card, CardBody, CardHeader, CardTitle, Col, Row } from 'react-bootstrap'
import { toast } from 'react-toastify'
import { useCreateSeoPagesMutation, useGetSeoPagesQuery, useUpdateSeoPagesMutation, type SeoSectionKey } from '@/store/seoPagesApi'

// set to false if your schema allows empty background images
const REQUIRE_IMAGES = true

// =====================================================
// Section config (keys must match the backend schema: <key>Title, <key>SubTitle, <key>BgImage)
// =====================================================

const SECTIONS: { key: SeoSectionKey; label: string }[] = [
  { key: 'about', label: 'About Us' },
  { key: 'services', label: 'Services' },
  { key: 'servicesDetails', label: 'Services Details' },
  { key: 'product', label: 'Product' },
  { key: 'productDetails', label: 'Product Details' },
  { key: 'news', label: 'News' },
  { key: 'newsDetails', label: 'News Details' },
  { key: 'career', label: 'Career' },
  { key: 'contact', label: 'Contact' },
  { key: 'award', label: 'Awards' },
  { key: 'ourPartner', label: 'Our Partner' },
  { key: 'mediaCoverage', label: 'Media Coverage' },
  { key: 'gallery', label: 'Gallery' },
  { key: 'faq', label: 'FAQ' },
  { key: 'privacy', label: 'Privacy Policy' },
  { key: 'terms', label: 'Terms & Conditions' },
]

type SectionText = { title: string; subTitle: string }
type FormState = Record<SeoSectionKey, SectionText>
type ImageState = Partial<Record<SeoSectionKey, File | null>>

const emptyForm = (): FormState => Object.fromEntries(SECTIONS.map((s) => [s.key, { title: '', subTitle: '' }])) as FormState

const formFromItem = (item: any): FormState =>
  Object.fromEntries(
    SECTIONS.map((s) => [s.key, { title: String(item?.[`${s.key}Title`] ?? ''), subTitle: String(item?.[`${s.key}SubTitle`] ?? '') }]),
  ) as FormState

// =====================================================
// Small pieces
// =====================================================

const ImageInput = ({ existingUrl, invalid, onFile }: { existingUrl?: string; invalid?: boolean; onFile: (file: File | null) => void }) => {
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
      <label className="form-label">Background Image{REQUIRE_IMAGES && ' *'}</label>
      <input type="file" accept="image/*" className={`form-control ${invalid ? 'is-invalid' : ''}`} onChange={handleFile} />
      {preview && (
        <div className="border rounded p-2 bg-light mt-2" style={{ maxWidth: 320 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={preview} alt="Background" style={{ width: '100%', height: 140, objectFit: 'cover' }} />
        </div>
      )}
    </div>
  )
}

// =====================================================
// Page
// =====================================================

const SeoPages = () => {
  const { data: list, isLoading } = useGetSeoPagesQuery()
  const [createSeoPages, { isLoading: creating }] = useCreateSeoPagesMutation()
  const [updateSeoPages, { isLoading: updating }] = useUpdateSeoPagesMutation()

  // single document: use the first one if it exists
  const item = list?.[0]

  const [form, setForm] = useState<FormState>(emptyForm)
  const [images, setImages] = useState<ImageState>({})
  const [submitted, setSubmitted] = useState(false)
  const [openKeys, setOpenKeys] = useState<string[]>([SECTIONS[0].key])

  // sync the form with the saved document
  useEffect(() => {
    if (!item) return
    setForm(formFromItem(item))
    setImages({})
  }, [item])

  const setText = (key: SeoSectionKey, name: keyof SectionText, value: string) => setForm((p) => ({ ...p, [key]: { ...p[key], [name]: value } }))

  const setImage = (key: SeoSectionKey, file: File | null) => setImages((p) => ({ ...p, [key]: file }))

  const savedImage = (key: SeoSectionKey): string => (item as any)?.[`${key}BgImage`] ?? ''

  const textMissing = (key: SeoSectionKey) => !form[key].title.trim() || !form[key].subTitle.trim()
  const imageMissing = (key: SeoSectionKey) => REQUIRE_IMAGES && !images[key] && !savedImage(key)
  const sectionIncomplete = (key: SeoSectionKey) => textMissing(key) || imageMissing(key)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)

    const bad = SECTIONS.find((s) => sectionIncomplete(s.key))
    if (bad) {
      setOpenKeys((prev) => (prev.includes(bad.key) ? prev : [...prev, bad.key]))
      toast.error(`${bad.label}: title, sub-title${REQUIRE_IMAGES ? ' and image are' : ' are'} required`)
      return
    }

    try {
      const data = new FormData()

      SECTIONS.forEach(({ key }) => {
        data.append(`${key}Title`, form[key].title.trim())
        data.append(`${key}SubTitle`, form[key].subTitle.trim())

        const file = images[key]
        if (file) data.append(`${key}BgImage`, file)
      })

      if (item) {
        await updateSeoPages({ id: item._id, data }).unwrap()
        toast.success('SEO Pages updated successfully')
      } else {
        await createSeoPages(data).unwrap()
        toast.success('SEO Pages created successfully')
      }

      setSubmitted(false)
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
          <CardTitle as="h4">SEO Pages</CardTitle>
        </CardHeader>

        <CardBody>
          <Accordion alwaysOpen activeKey={openKeys} onSelect={(k) => setOpenKeys(Array.isArray(k) ? k : k ? [k] : [])}>
            {SECTIONS.map(({ key, label }) => {
              const incomplete = submitted && sectionIncomplete(key)

              return (
                <Accordion.Item eventKey={key} key={key}>
                  <Accordion.Header>
                    <span className={incomplete ? 'text-danger' : ''}>
                      {label}
                      {incomplete && <span className="ms-1">*</span>}
                    </span>
                  </Accordion.Header>

                  <Accordion.Body>
                    <Row>
                      <Col md={6}>
                        <div className="mb-3">
                          <label className="form-label">Title *</label>
                          <input
                            type="text"
                            className={`form-control ${submitted && !form[key].title.trim() ? 'is-invalid' : ''}`}
                            value={form[key].title}
                            disabled={busy}
                            onChange={(e) => setText(key, 'title', e.target.value)}
                          />
                        </div>
                      </Col>

                      <Col md={6}>
                        <div className="mb-3">
                          <label className="form-label">Sub-Title *</label>
                          <input
                            type="text"
                            className={`form-control ${submitted && !form[key].subTitle.trim() ? 'is-invalid' : ''}`}
                            value={form[key].subTitle}
                            disabled={busy}
                            onChange={(e) => setText(key, 'subTitle', e.target.value)}
                          />
                        </div>
                      </Col>
                    </Row>

                    {/* key remounts the input after each save so the picked file resets */}
                    <ImageInput
                      key={`${item?._id}-${item?.updatedAt}-${key}`}
                      existingUrl={savedImage(key)}
                      invalid={submitted && imageMissing(key)}
                      onFile={(file) => setImage(key, file)}
                    />
                  </Accordion.Body>
                </Accordion.Item>
              )
            })}
          </Accordion>

          <button type="submit" className="btn btn-primary w-100 mt-4" disabled={busy}>
            {busy ? 'Please wait...' : item ? 'Update' : 'Create'}
          </button>
        </CardBody>
      </Card>
    </form>
  )
}

export default SeoPages
