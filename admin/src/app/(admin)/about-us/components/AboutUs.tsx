'use client'

import React, { useEffect, useState } from 'react'
import { Card, CardBody, CardHeader, CardTitle, Col, Row } from 'react-bootstrap'
import { toast } from 'react-toastify'
import { useCreateAboutUsMutation, useGetAboutUsQuery, useUpdateAboutUsMutation } from '@/store/aboutUsApi'
import type { IAboutUs } from '@/store/aboutUsApi'

// =====================================================
// Field config (names must match the backend schema)
// =====================================================

type Field = { name: string; label: string; area?: boolean }

const TEXT_SECTIONS: { title: string; fields: Field[] }[] = [
  {
    title: 'Main',
    fields: [
      { name: 'title', label: 'Title' },
      { name: 'subTitle', label: 'Sub-Title' },
      { name: 'shortDesc', label: 'Short Description', area: true },
      { name: 'imgOverTitle', label: 'Image Over Title' },
    ],
  },
  {
    title: 'Overview',
    fields: [
      { name: 'overviewTitle', label: 'Overview Title' },
      { name: 'overviewSubTitle', label: 'Overview Sub-Title' },
      { name: 'overviewShortDesc', label: 'Overview Short Description', area: true },
      { name: 'overviewDesc', label: 'Overview Description', area: true },
    ],
  },
  {
    title: 'Core Values',
    fields: [
      { name: 'corrvalueTitle', label: 'Core Values Title' },
      { name: 'corrvalueSubTitle', label: 'Core Values Sub-Title' },
    ],
  },
]

const LISTS = [
  { name: 'values', title: 'Values', fields: [{ name: 'title', label: 'Title' }] },
  {
    name: 'overviewValues',
    title: 'Overview Values',
    fields: [
      { name: 'title', label: 'Title' },
      { name: 'shortDesc', label: 'Short Description', area: true },
    ],
  },
  {
    name: 'corrvalue',
    title: 'Core Values List',
    fields: [
      { name: 'icon', label: 'Icon' },
      { name: 'title', label: 'Title' },
      { name: 'shortDesc', label: 'Short Description', area: true },
    ],
  },
] as const

type ListName = (typeof LISTS)[number]['name']
type Row_ = Record<string, string>

type FormState = {
  texts: Record<string, string>
  lists: Record<ListName, Row_[]>
}

const TEXT_FIELDS = TEXT_SECTIONS.flatMap((s) => s.fields)

const emptyForm = (): FormState => ({
  texts: Object.fromEntries(TEXT_FIELDS.map((f) => [f.name, ''])),
  lists: { values: [], overviewValues: [], corrvalue: [] },
})

const formFromItem = (item: IAboutUs): FormState => ({
  texts: Object.fromEntries(TEXT_FIELDS.map((f) => [f.name, String((item as any)[f.name] ?? '')])),
  lists: Object.fromEntries(
    LISTS.map((l) => [l.name, ((item as any)[l.name] ?? []).map((r: Row_) => Object.fromEntries(l.fields.map((f) => [f.name, r[f.name] ?? ''])))]),
  ) as Record<ListName, Row_[]>,
})

// =====================================================
// Small pieces
// =====================================================

const TextField = ({ field, value, onChange, disabled }: { field: Field; value: string; onChange: (v: string) => void; disabled?: boolean }) => (
  <div className="mb-3">
    <label className="form-label">{field.label} *</label>
    {field.area ? (
      <textarea rows={3} className="form-control" value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)} />
    ) : (
      <input type="text" className="form-control" value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)} />
    )}
  </div>
)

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
          <img src={preview} alt="About us" style={{ width: '100%', height: 160, objectFit: 'contain' }} />
        </div>
      )}
    </div>
  )
}

// =====================================================
// Page
// =====================================================

const AboutUs = () => {
  const { data: list, isLoading } = useGetAboutUsQuery()
  const [createAboutUs, { isLoading: creating }] = useCreateAboutUsMutation()
  const [updateAboutUs, { isLoading: updating }] = useUpdateAboutUsMutation()

  // single document: use the first one if it exists
  const item = list?.[0]

  const [form, setForm] = useState<FormState>(emptyForm)
  const [imgFile, setImgFile] = useState<File | null>(null)

  // sync the form with the saved document
  useEffect(() => {
    if (!item) return
    setForm(formFromItem(item))
    setImgFile(null)
  }, [item])

  const setText = (name: string, value: string) => setForm((p) => ({ ...p, texts: { ...p.texts, [name]: value } }))

  const addRow = (list: ListName) => setForm((p) => ({ ...p, lists: { ...p.lists, [list]: [...p.lists[list], {}] } }))
  const removeRow = (list: ListName, i: number) =>
    setForm((p) => ({ ...p, lists: { ...p.lists, [list]: p.lists[list].filter((_, idx) => idx !== i) } }))
  const setRow = (list: ListName, i: number, name: string, value: string) =>
    setForm((p) => ({ ...p, lists: { ...p.lists, [list]: p.lists[list].map((r, idx) => (idx === i ? { ...r, [name]: value } : r)) } }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const missing = TEXT_FIELDS.find((f) => !form.texts[f.name].trim())
    if (missing) return toast.error(`${missing.label} is required`)
    if (!imgFile && !item?.img) return toast.error('Image is required')

    // rows left completely empty are ignored; half-filled rows are errors
    const rows = {} as Record<ListName, Row_[]>
    for (const l of LISTS) {
      rows[l.name] = form.lists[l.name].filter((r) => l.fields.some((f) => r[f.name]?.trim()))
      const bad = rows[l.name].findIndex((r) => l.fields.some((f) => !r[f.name]?.trim()))
      if (bad !== -1) return toast.error(`${l.title} ${bad + 1}: fill all fields`)
    }

    try {
      const data = new FormData()
      TEXT_FIELDS.forEach((f) => data.append(f.name, form.texts[f.name].trim()))
      LISTS.forEach((l) => rows[l.name].forEach((r, i) => l.fields.forEach((f) => data.append(`${l.name}[${i}][${f.name}]`, r[f.name].trim()))))
      if (imgFile) data.append('img', imgFile)

      if (item) {
        await updateAboutUs({ id: item._id, data }).unwrap()
        toast.success('About Us updated successfully')
      } else {
        await createAboutUs(data).unwrap()
        toast.success('About Us created successfully')
      }
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  if (isLoading) return <div>Loading...</div>

  const busy = creating || updating

  const renderList = (name: ListName) => {
    const l = LISTS.find((x) => x.name === name)!

    return (
      <div className="mb-3">
        <div className="d-flex justify-content-between align-items-center mb-2">
          <h6 className="mb-0">{l.title}</h6>
          <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => addRow(name)} disabled={busy}>
            + Add
          </button>
        </div>

        {form.lists[name].length === 0 && <p className="text-muted">Nothing added yet.</p>}

        {form.lists[name].map((row, i) => (
          <div key={i} className="border rounded p-3 mb-2">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <strong>#{i + 1}</strong>
              <button type="button" className="btn btn-sm btn-soft-danger" onClick={() => removeRow(name, i)} disabled={busy}>
                Remove
              </button>
            </div>
            {l.fields.map((f: Field) => (
              <TextField key={f.name} field={f} value={row[f.name] ?? ''} onChange={(v) => setRow(name, i, f.name, v)} disabled={busy} />
            ))}
          </div>
        ))}
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Card>
        <CardHeader>
          <CardTitle as="h4">About Us</CardTitle>
        </CardHeader>

        <CardBody>
          {/* key remounts the input after each save so the picked file resets */}
          <ImageInput key={`${item?._id}-${item?.updatedAt}`} existingUrl={item?.img} onFile={setImgFile} />

          {TEXT_SECTIONS.map((section) => (
            <div key={section.title} className="mb-2">
              <h5 className="mt-3">{section.title}</h5>
              <Row>
                {section.fields.map((f) => (
                  <Col md={f.area ? 12 : 6} key={f.name}>
                    <TextField field={f} value={form.texts[f.name]} onChange={(v) => setText(f.name, v)} disabled={busy} />
                  </Col>
                ))}
              </Row>

              {/* list that belongs under this section */}
              {section.title === 'Main' && renderList('values')}
              {section.title === 'Overview' && renderList('overviewValues')}
              {section.title === 'Core Values' && renderList('corrvalue')}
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

export default AboutUs
