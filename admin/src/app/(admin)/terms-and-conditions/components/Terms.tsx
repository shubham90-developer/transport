'use client'

import React, { useEffect, useMemo, useState } from 'react'

import dynamic from 'next/dynamic'

import { Card, CardBody, CardHeader, CardTitle, Col, Row } from 'react-bootstrap'

import { toast } from 'react-toastify'

import { useCreateTermsMutation, useGetTermsQuery, useUpdateTermsMutation } from '@/store/termsApi'

// @ts-ignore
import 'react-quill-new/dist/quill.snow.css'

// Quill touches `document`, so it must only render on the client.
const ReactQuill = dynamic(() => import('react-quill-new'), { ssr: false })

// ---------- types ----------
type Field = 'title' | 'subTitle' | 'shortDesc' | 'content'

type TermsFormData = Record<Field, string>

const FIELD_LABELS: Record<Field, string> = {
  title: 'Title',
  subTitle: 'Sub Title',
  shortDesc: 'Short Description',
  content: 'Content',
}

const FIELDS: Field[] = ['title', 'subTitle', 'shortDesc', 'content']

// ---------- helpers ----------
const emptyForm = (): TermsFormData => ({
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
const Terms = () => {
  const { data: termsResponse, isLoading, isError, error, refetch } = useGetTermsQuery()

  const [createTerms, { isLoading: creating }] = useCreateTermsMutation()
  const [updateTerms, { isLoading: updating }] = useUpdateTermsMutation()

  const [formData, setFormData] = useState<TermsFormData>(emptyForm)
  const [submitted, setSubmitted] = useState(false)

  const terms = useMemo(() => normalizeResponse(termsResponse), [termsResponse])

  // A 404 just means nothing has been created yet, so the empty form should still show.
  const notFound = isError && (error as any)?.status === 404

  const isSaving = creating || updating

  useEffect(() => {
    if (!terms) return

    setFormData({
      title: toText(terms.title),
      // falls back to the old badgeTitle field for legacy data
      subTitle: toText(terms.subTitle ?? terms.badgeTitle),
      shortDesc: toText(terms.shortDesc),
      content: toText(terms.content),
    })
  }, [terms])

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
      if (terms?._id) {
        await updateTerms({ _id: terms._id, ...payload }).unwrap()
        toast.success('Terms & Conditions updated successfully')
      } else {
        await createTerms(payload).unwrap()
        toast.success('Terms & Conditions created successfully')
      }

      setSubmitted(false)
      await refetch()
    } catch (err: any) {
      console.error('Terms & Conditions error:', err)
      toast.error(err?.data?.message || 'Something went wrong')
    }
  }

  if (isLoading) {
    return (
      <div className="py-5 text-center">
        <div className="spinner-border text-primary" role="status" />
        <div className="mt-2">Loading Terms & Conditions...</div>
      </div>
    )
  }

  if (isError && !notFound) {
    return <div className="alert alert-danger">Unable to load Terms & Conditions.</div>
  }

  const buttonLabel = isSaving ? (terms?._id ? 'Updating...' : 'Creating...') : terms?._id ? 'Update Terms & Conditions' : 'Create Terms & Conditions'

  return (
    <form onSubmit={handleSubmit}>
      <style>{`
        .terms-editor .ql-editor { min-height: 300px; }
        .terms-editor.is-invalid-editor .ql-toolbar,
        .terms-editor.is-invalid-editor .ql-container { border-color: var(--bs-danger, #dc3545); }
      `}</style>

      <Card className="mb-4">
        <CardHeader>
          <CardTitle as="h4" className="mb-0">
            Terms & Conditions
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
                  placeholder="e.g. Legal"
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
                  placeholder="e.g. Terms & Conditions"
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
            Terms & Conditions Content
          </CardTitle>
        </CardHeader>

        <CardBody>
          <div className={`mb-3 terms-editor ${invalid('content') ? 'is-invalid-editor' : ''}`}>
            <label className="form-label">
              Content
              <span className="text-danger ms-1">*</span>
            </label>

            <ReactQuill
              theme="snow"
              value={formData.content}
              onChange={(value: string) => handleChange('content', value)}
              placeholder="Enter Terms & Conditions content..."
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

export default Terms
