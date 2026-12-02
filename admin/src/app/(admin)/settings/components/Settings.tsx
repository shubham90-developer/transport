'use client'

import React, { useEffect, useState } from 'react'

import { Card, CardBody, CardHeader, CardTitle, Col, Row } from 'react-bootstrap'

import Image from 'next/image'
import { toast } from 'react-toastify'

import { useCreateSettingMutation, useGetSettingsQuery, useUpdateSettingMutation } from '@/store/settingApi'

// =====================================================
// TYPES
// =====================================================

type TextField =
  | 'mobileNo'
  | 'alternateMobileNo'
  | 'mail'
  | 'alternateEmail'
  | 'address'
  | 'addressIframe'
  | 'workingHrs'
  | 'facebook'
  | 'instagram'
  | 'youtube'
  | 'linkedin'
  | 'twitter'
  | 'whatsApp'
  | 'footerDesc'
  | 'footerCopyrights'

type FileField = 'logo' | 'favicon'

const TEXT_FIELDS: TextField[] = [
  'mobileNo',
  'alternateMobileNo',
  'mail',
  'alternateEmail',
  'address',
  'addressIframe',
  'workingHrs',
  'facebook',
  'instagram',
  'youtube',
  'linkedin',
  'twitter',
  'whatsApp',
  'footerDesc',
  'footerCopyrights',
]

const SOCIAL_FIELDS: { name: TextField; label: string }[] = [
  { name: 'facebook', label: 'Facebook' },
  { name: 'instagram', label: 'Instagram' },
  { name: 'youtube', label: 'YouTube' },
  { name: 'linkedin', label: 'LinkedIn' },
  { name: 'twitter', label: 'Twitter / X' },
  { name: 'whatsApp', label: 'WhatsApp' },
]

// =====================================================
// HELPERS
// =====================================================

// Reads a value as a plain string. Old records that still hold { en, ar } fall back to the English text.
const toText = (value: unknown): string => {
  if (typeof value === 'string') return value
  if (value && typeof value === 'object') return (value as { en?: string }).en ?? ''
  return ''
}

const initialForm = (): Record<TextField, string> => ({
  mobileNo: '',
  alternateMobileNo: '',
  mail: '',
  alternateEmail: '',
  address: '',
  addressIframe: '',
  workingHrs: '',
  facebook: '',
  instagram: '',
  youtube: '',
  linkedin: '',
  twitter: '',
  whatsApp: '',
  footerDesc: '',
  footerCopyrights: '',
})

const Settings = () => {
  // ===================================================
  // API
  // ===================================================

  const [createSettings, { isLoading: isCreating }] = useCreateSettingMutation()

  const [updateSettings, { isLoading: isUpdating }] = useUpdateSettingMutation()

  const { data: settingsData, isLoading, isError } = useGetSettingsQuery()

  const settings: any = Array.isArray(settingsData) ? settingsData[0] : settingsData

  // ===================================================
  // FORM
  // ===================================================

  const [form, setForm] = useState<Record<TextField, string>>(initialForm)
  const [files, setFiles] = useState<Record<FileField, File | null>>({ logo: null, favicon: null })

  const [logoPreview, setLogoPreview] = useState('')
  const [faviconPreview, setFaviconPreview] = useState('')

  // ===================================================
  // SET EXISTING DATA
  // ===================================================

  useEffect(() => {
    if (!settings) return

    const next = initialForm()
    TEXT_FIELDS.forEach((field) => {
      next[field] = toText(settings[field])
    })
    setForm(next)

    setFiles({ logo: null, favicon: null })
    setLogoPreview(settings.logo || '')
    setFaviconPreview(settings.favicon || '')
  }, [settings])

  // ===================================================
  // CHANGE HANDLERS
  // ===================================================

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target

    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.name as FileField
    const file = e.target.files?.[0] || null

    if (!file) return

    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image')
      return
    }

    setFiles((prev) => ({ ...prev, [name]: file }))

    const preview = URL.createObjectURL(file)

    if (name === 'logo') setLogoPreview(preview)
    if (name === 'favicon') setFaviconPreview(preview)
  }

  // ===================================================
  // SUBMIT
  // ===================================================

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    try {
      const payload = new FormData()

      if (files.logo) payload.append('logo', files.logo)
      if (files.favicon) payload.append('favicon', files.favicon)

      TEXT_FIELDS.forEach((field) => payload.append(field, form[field].trim()))

      if (settings?._id) {
        await updateSettings(payload).unwrap()
        toast.success('Settings updated successfully')
      } else {
        await createSettings(payload).unwrap()
        toast.success('Settings created successfully')
      }
    } catch (error: any) {
      console.error('Settings Error:', error)
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  const isSubmitting = isCreating || isUpdating

  // ===================================================
  // LOADING / ERROR
  // ===================================================

  if (isLoading) {
    return (
      <div className="py-5 text-center">
        <div className="spinner-border text-primary" />

        <div className="mt-2">Loading settings...</div>
      </div>
    )
  }

  if (isError) {
    return <div className="alert alert-danger">Unable to load settings.</div>
  }

  // ===================================================
  // UI
  // ===================================================

  return (
    <Row>
      <Col xl={12}>
        <form onSubmit={onSubmit}>
          {/* =========================================
              GENERAL SETTINGS
          ========================================= */}

          <Card>
            <CardHeader>
              <CardTitle as="h4" className="mb-0">
                General Settings
              </CardTitle>
            </CardHeader>

            <CardBody>
              <Row>
                {/* LOGO */}

                <Col md={6}>
                  <div className="mb-3">
                    <label className="form-label">Logo</label>

                    <input type="file" name="logo" className="form-control" accept="image/*" onChange={handleFile} />

                    {logoPreview && (
                      <div className="mt-2">
                        <Image src={logoPreview} width={120} height={70} alt="Logo" className="rounded border object-fit-contain" unoptimized />
                      </div>
                    )}
                  </div>
                </Col>

                {/* FAVICON */}

                <Col md={6}>
                  <div className="mb-3">
                    <label className="form-label">Favicon</label>

                    <input type="file" name="favicon" className="form-control" accept="image/*" onChange={handleFile} />

                    {faviconPreview && (
                      <div className="mt-2">
                        <Image src={faviconPreview} width={60} height={60} alt="Favicon" className="rounded border object-fit-contain" unoptimized />
                      </div>
                    )}
                  </div>
                </Col>

                {/* MOBILE */}

                <Col md={6}>
                  <div className="mb-3">
                    <label className="form-label">Mobile No.</label>

                    <input type="text" name="mobileNo" value={form.mobileNo} onChange={handleChange} className="form-control" />
                  </div>
                </Col>

                {/* ALTERNATE MOBILE */}

                <Col md={6}>
                  <div className="mb-3">
                    <label className="form-label">Alternate Mobile No.</label>

                    <input type="text" name="alternateMobileNo" value={form.alternateMobileNo} onChange={handleChange} className="form-control" />
                  </div>
                </Col>

                {/* EMAIL */}

                <Col md={6}>
                  <div className="mb-3">
                    <label className="form-label">Email Address</label>

                    <input type="email" name="mail" value={form.mail} onChange={handleChange} className="form-control" />
                  </div>
                </Col>

                {/* ALTERNATE EMAIL */}

                <Col md={6}>
                  <div className="mb-3">
                    <label className="form-label">Alternate Email</label>

                    <input type="email" name="alternateEmail" value={form.alternateEmail} onChange={handleChange} className="form-control" />
                  </div>
                </Col>

                {/* ADDRESS */}

                <Col md={12}>
                  <div className="mb-3">
                    <label className="form-label">Address</label>

                    <textarea name="address" rows={3} value={form.address} onChange={handleChange} className="form-control" />
                  </div>
                </Col>

                {/* MAP URL */}

                <Col md={12}>
                  <div className="mb-3">
                    <label className="form-label">Address Map URL</label>

                    <textarea
                      name="addressIframe"
                      rows={3}
                      value={form.addressIframe}
                      onChange={handleChange}
                      className="form-control"
                      placeholder="https://www.google.com/maps/embed?pb=..."
                    />

                    <div className="form-text">Paste only the Google Maps embed URL (the src value), not the full iframe code.</div>
                  </div>
                </Col>

                {/* WORKING HOURS */}

                <Col md={12}>
                  <div className="mb-3">
                    <label className="form-label">Working Hours</label>

                    <input type="text" name="workingHrs" value={form.workingHrs} onChange={handleChange} className="form-control" />
                  </div>
                </Col>
              </Row>
            </CardBody>
          </Card>

          {/* =========================================
              SOCIAL MEDIA
          ========================================= */}

          <Card>
            <CardHeader>
              <CardTitle as="h4" className="mb-0">
                Social Media
              </CardTitle>
            </CardHeader>

            <CardBody>
              <Row>
                {SOCIAL_FIELDS.map(({ name, label }) => (
                  <Col md={6} key={name}>
                    <div className="mb-3">
                      <label className="form-label">{label}</label>

                      <input type="url" name={name} value={form[name]} onChange={handleChange} className="form-control" />
                    </div>
                  </Col>
                ))}
              </Row>
            </CardBody>
          </Card>

          {/* =========================================
              FOOTER
          ========================================= */}

          <Card>
            <CardHeader>
              <CardTitle as="h4" className="mb-0">
                Footer
              </CardTitle>
            </CardHeader>

            <CardBody>
              <Row>
                {/* FOOTER DESCRIPTION */}

                <Col md={12}>
                  <div className="mb-3">
                    <label className="form-label">Footer Description</label>

                    <textarea name="footerDesc" rows={4} value={form.footerDesc} onChange={handleChange} className="form-control" />
                  </div>
                </Col>

                {/* COPYRIGHT */}

                <Col md={12}>
                  <div className="mb-3">
                    <label className="form-label">Footer Copyrights</label>

                    <input type="text" name="footerCopyrights" value={form.footerCopyrights} onChange={handleChange} className="form-control" />
                  </div>
                </Col>

                {/* SUBMIT */}

                <Col md={12}>
                  <button type="submit" className="btn btn-primary px-4" disabled={isSubmitting}>
                    {isSubmitting ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" />
                        Saving...
                      </>
                    ) : settings?._id ? (
                      'Update Settings'
                    ) : (
                      'Create Settings'
                    )}
                  </button>
                </Col>
              </Row>
            </CardBody>
          </Card>
        </form>
      </Col>
    </Row>
  )
}

export default Settings
