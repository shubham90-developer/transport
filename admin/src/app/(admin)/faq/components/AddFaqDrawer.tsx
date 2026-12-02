'use client'

import React, { useState } from 'react'
import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { toast } from 'react-toastify'
import { useCreateFaqMutation } from '@/store/faqApi'

// ---------- types ----------
export type FaqField = 'question' | 'answer'

export type FaqFormState = {
  question: string
  answer: string
}

// ---------- helpers ----------
export const emptyFaqForm = (): FaqFormState => ({ question: '', answer: '' })

// Reads plain strings (also tolerates old { en, ar } records)
const toText = (value: unknown): string => {
  if (typeof value === 'string') return value
  return ((value as { en?: string } | null)?.en ?? '').toString()
}

// Converts an API item into a safe form state (used by the Edit drawer)
export const toFaqForm = (faq?: { question?: unknown; answer?: unknown } | null): FaqFormState =>
  faq ? { question: toText(faq.question), answer: toText(faq.answer) } : emptyFaqForm()

export const isFaqIncomplete = (form: FaqFormState) => !form.question.trim() || !form.answer.trim()

// ---------- shared form fields ----------
type FaqFormFieldsProps = {
  form?: FaqFormState
  onChange: (field: FaqField, value: string) => void
  submitted: boolean
}

export const FaqFormFields = ({ form = emptyFaqForm(), onChange, submitted }: FaqFormFieldsProps) => {
  const questionInvalid = submitted && !form.question.trim()
  const answerInvalid = submitted && !form.answer.trim()

  return (
    <>
      {/* QUESTION */}
      <div className="mb-3">
        <label className="form-label">
          Question<span className="text-danger ms-1">*</span>
        </label>
        <input
          type="text"
          className={`form-control ${questionInvalid ? 'is-invalid' : ''}`}
          placeholder="Enter question"
          value={form.question}
          onChange={(e) => onChange('question', e.target.value)}
        />
      </div>

      {/* ANSWER */}
      <div className="mb-3">
        <label className="form-label">
          Answer<span className="text-danger ms-1">*</span>
        </label>
        <textarea
          rows={6}
          className={`form-control ${answerInvalid ? 'is-invalid' : ''}`}
          placeholder="Enter answer"
          value={form.answer}
          onChange={(e) => onChange('answer', e.target.value)}
        />
      </div>
    </>
  )
}

// ---------- drawer ----------
const AddFaqDrawer = () => {
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState<FaqFormState>(emptyFaqForm)
  const [submitted, setSubmitted] = useState(false)

  const [createFaq, { isLoading: isCreating }] = useCreateFaqMutation()

  const handleChange = (field: FaqField, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const resetForm = () => {
    setForm(emptyFaqForm())
    setSubmitted(false)
  }

  const handleClose = () => {
    setOpen(false)
    resetForm()
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSubmitted(true)

    if (isFaqIncomplete(form)) {
      toast.error('Question and answer are required')
      return
    }

    try {
      await createFaq({
        question: form.question.trim(),
        answer: form.answer.trim(),
      }).unwrap()

      toast.success('FAQ created successfully')
      handleClose()
    } catch (error: any) {
      console.error(error)
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  return (
    <>
      {/* OPEN BUTTON */}
      <button type="button" className="btn btn-primary d-flex align-items-center gap-2" onClick={() => setOpen(true)}>
        <IconifyIcon icon="solar:add-circle-broken" />
        Add FAQ
      </button>

      {/* OVERLAY */}
      {open && (
        <div className="position-fixed top-0 start-0 w-100 h-100" style={{ background: 'rgba(0,0,0,0.5)', zIndex: 1040 }} onClick={handleClose} />
      )}

      {/* DRAWER */}
      <div
        aria-hidden={!open}
        className="position-fixed top-0 end-0 bg-white h-100 shadow-lg"
        style={{
          width: '520px',
          maxWidth: '100%',
          zIndex: 1050,
          transform: open ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform 0.3s ease',
          overflowY: 'auto',
        }}>
        {/* HEADER */}
        <div className="p-3 border-bottom bg-light d-flex justify-content-between align-items-center">
          <h5 className="mb-0 fw-bold">Add FAQ</h5>
          <button
            type="button"
            aria-label="Close"
            className="btn btn-sm btn-danger rounded-circle d-flex align-items-center justify-content-center"
            style={{ width: 32, height: 32 }}
            onClick={handleClose}>
            ✕
          </button>
        </div>

        {/* FORM */}
        <form onSubmit={handleSubmit}>
          <div className="p-3">
            <FaqFormFields form={form} onChange={handleChange} submitted={submitted} />
          </div>

          {/* FOOTER */}
          <div className="p-3 border-top d-flex gap-2">
            <button type="button" className="btn btn-light w-100" onClick={handleClose} disabled={isCreating}>
              Cancel
            </button>

            <button type="submit" className="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2" disabled={isCreating}>
              {isCreating ? (
                <>
                  <span className="spinner-border spinner-border-sm" />
                  Adding...
                </>
              ) : (
                <>
                  <IconifyIcon icon="solar:diskette-broken" />
                  Add
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </>
  )
}

export default AddFaqDrawer
