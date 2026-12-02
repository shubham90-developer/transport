'use client'

import React, { useEffect, useMemo, useState } from 'react'

import dynamic from 'next/dynamic'

import { Card, CardBody, CardHeader, CardTitle, Col, Row } from 'react-bootstrap'

import { toast } from 'react-toastify'

import { useCreatePrivacyMutation, useGetPrivacyQuery, useUpdatePrivacyMutation } from '@/store/privacyPolicyApi'

// @ts-ignore
import 'react-quill-new/dist/quill.snow.css'

// Quill touches `document`, so it must only render on the client.
const ReactQuill = dynamic(() => import('react-quill-new'), { ssr: false })

// ---------- types ----------
type Field = 'title' | 'subTitle' | 'shortDesc' | 'content'

type PrivacyFormData = Record<Field, string>

const FIELD_LABELS: Record<Field, string> = {
  title: 'Title',
  subTitle: 'Sub Title',
  shortDesc: 'Short Description',
  content: 'Content',
}

const FIELDS: Field[] = ['title', 'subTitle', 'shortDesc', 'content']

// ---------- helpers ----------
const emptyForm = (): PrivacyFormData => ({
  title: '',
  subTitle: '',
  shortDesc: '',
  content: '',
})

// Safely read a text value. Also handles legacy { en, ar } data.
const toText = (value: unknown): string => {
  if (typeof value === 'string') return value
  return ((value as { en?: string } | null)?.en ?? '').toString()
}

// Accepts { data: [...] }, { data: {...} }, [...] or {...} and returns one document (or null).
const normalizeResponse = (response: any) => {
  if (!response) return null

  const payload = response.data ?? response

  return Array.isArray(payload) ? (payload[0] ?? null) : payload
}

// Quill reports "<p><br></p>" for an empty editor, so strip tags before checking.
// Content that only contains media (image, video, iframe) still counts as filled.
const isQuillEmpty = (value: string) => {
  if (/<(img|iframe|video)/i.test(value)) return false

  const text = value
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .trim()

  return !text
}

const isFieldEmpty = (field: Field, value: string) => (field === 'content' ? isQuillEmpty(value ?? '') : !(value ?? '').trim())

// ---------- component ----------
const PrivacyPolicy = () => {
  const { data: privacyResponse, isLoading, isError, error, refetch } = useGetPrivacyQuery()

  const [createPrivacy, { isLoading: creating }] = useCreatePrivacyMutation()
  const [updatePrivacy, { isLoading: updating }] = useUpdatePrivacyMutation()

  const [formData, setFormData] = useState<PrivacyFormData>(emptyForm)
  const [submitted, setSubmitted] = useState(false)

  const privacy = useMemo(() => normalizeResponse(privacyResponse), [privacyResponse])

  // A 404 just means nothing has been created yet, so the empty form should still show.
  const notFound = isError && (error as any)?.status === 404

  const isSaving = creating || updating

  useEffect(() => {
    if (!privacy) return

    setFormData({
      title: toText(privacy.title),
      // falls back to the old badgeTitle field for legacy data
      subTitle: toText(privacy.subTitle ?? privacy.badgeTitle),
      shortDesc: toText(privacy.shortDesc),
      content: toText(privacy.content),
    })
  }, [privacy])

  const handleChange = (field: Field, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const invalid = (field: Field) => submitted && isFieldEmpty(field, formData[field])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSubmitted(true)

    const missing = FIELDS.find((field) => isFieldEmpty(field, formData[field]))

    if (missing) {
      toast.error(`${FIELD_LABELS[missing]} is required`)
      return
    }

    const payload = {
      title: formData.title.trim(),
      subTitle: formData.subTitle.trim(),
      shortDesc: formData.shortDesc.trim(),
      content: formData.content,
    }

    try {
      if (privacy?._id) {
        await updatePrivacy({ _id: privacy._id, ...payload }).unwrap()
        toast.success('Privacy Policy updated successfully')
      } else {
        await createPrivacy(payload).unwrap()
        toast.success('Privacy Policy created successfully')
      }

      setSubmitted(false)
      await refetch()
    } catch (err: any) {
      console.error('Privacy Policy error:', err)
      toast.error(err?.data?.message || 'Something went wrong')
    }
  }

  if (isLoading) {
    return (
      <div className="py-5 text-center">
        <div className="spinner-border text-primary" role="status" />
        <div className="mt-2">Loading Privacy Policy...</div>
      </div>
    )
  }

  if (isError && !notFound) {
    return <div className="alert alert-danger">Unable to load Privacy Policy.</div>
  }

  const buttonLabel = isSaving ? (privacy?._id ? 'Updating...' : 'Creating...') : privacy?._id ? 'Update Privacy Policy' : 'Create Privacy Policy'

  return (
    <form onSubmit={handleSubmit}>
      <style>{`
        .privacy-editor .ql-editor { min-height: 300px; }
        .privacy-editor.is-invalid-editor .ql-toolbar,
        .privacy-editor.is-invalid-editor .ql-container { border-color: var(--bs-danger, #dc3545); }
      `}</style>

      <Card className="mb-4">
        <CardHeader>
          <CardTitle as="h4" className="mb-0">
            Privacy Policy
          </CardTitle>
        </CardHeader>

        <CardBody>
          <Row>
            <Col md={6}>
              <div className="mb-3">
                <label htmlFor="subTitle" className="form-label">
                  Sub Title
                  <span className="text-danger ms-1">*</span>
                </label>

                <input
                  id="subTitle"
                  type="text"
                  className={`form-control ${invalid('subTitle') ? 'is-invalid' : ''}`}
                  value={formData.subTitle}
                  onChange={(e) => handleChange('subTitle', e.target.value)}
                  placeholder="e.g. Privacy & Security"
                />
              </div>
            </Col>

            <Col md={6}>
              <div className="mb-3">
                <label htmlFor="title" className="form-label">
                  Title
                  <span className="text-danger ms-1">*</span>
                </label>

                <input
                  id="title"
                  type="text"
                  className={`form-control ${invalid('title') ? 'is-invalid' : ''}`}
                  value={formData.title}
                  onChange={(e) => handleChange('title', e.target.value)}
                  placeholder="e.g. Privacy Policy"
                />
              </div>
            </Col>

            <Col md={12}>
              <div className="mb-3">
                <label htmlFor="shortDesc" className="form-label">
                  Short Description
                  <span className="text-danger ms-1">*</span>
                </label>

                <textarea
                  id="shortDesc"
                  rows={4}
                  className={`form-control ${invalid('shortDesc') ? 'is-invalid' : ''}`}
                  value={formData.shortDesc}
                  onChange={(e) => handleChange('shortDesc', e.target.value)}
                  placeholder="Enter short description..."
                />
              </div>
            </Col>
          </Row>
        </CardBody>
      </Card>

      <Card className="mb-4">
        <CardHeader>
          <CardTitle as="h4" className="mb-0">
            Privacy Policy Content
          </CardTitle>
        </CardHeader>

        <CardBody>
          <div className={`mb-3 privacy-editor ${invalid('content') ? 'is-invalid-editor' : ''}`}>
            <label className="form-label">
              Content
              <span className="text-danger ms-1">*</span>
            </label>

            <ReactQuill
              theme="snow"
              value={formData.content}
              onChange={(value: string) => handleChange('content', value)}
              placeholder="Enter Privacy Policy content..."
            />
          </div>
        </CardBody>
      </Card>

      <button type="submit" className="btn btn-primary w-100 mb-4" disabled={isSaving}>
        {buttonLabel}
      </button>
    </form>
  )
}

export default PrivacyPolicy
