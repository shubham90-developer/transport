'use client'

import React, { useEffect, useState } from 'react'
import { Card, CardBody, CardHeader, CardTitle, Col, Row } from 'react-bootstrap'
import { toast } from 'react-toastify'
import { useCreateCounterMutation, useGetCounterQuery, useUpdateCounterMutation } from '@/store/counterApi'
import type { CounterPayload } from '@/store/counterApi'

// `name` must match the backend keys exactly
const FIELDS: { name: keyof CounterPayload; label: string; md: number }[] = [
  { name: 'title', label: 'Title', md: 6 },
  { name: 'subtitle', label: 'Subtitle', md: 6 },
  { name: 'HappyClients', label: 'Happy Clients', md: 4 },
  { name: 'Cities', label: 'Cities', md: 4 },
  { name: 'ClientSatisfaction', label: 'Client Satisfaction', md: 4 },
]

const EMPTY_FORM: CounterPayload = {
  title: '',
  subtitle: '',
  HappyClients: '',
  Cities: '',
  ClientSatisfaction: '',
}

const Counter = () => {
  const { data: counters, isLoading } = useGetCounterQuery()
  const [createCounter, { isLoading: creating }] = useCreateCounterMutation()
  const [updateCounter, { isLoading: updating }] = useUpdateCounterMutation()

  // there is a single counter document: use the first one if it exists
  const counter = counters?.[0]

  const [formData, setFormData] = useState<CounterPayload>(EMPTY_FORM)

  // load existing data into the form
  useEffect(() => {
    if (!counter) return

    setFormData({
      title: counter.title ?? '',
      subtitle: counter.subtitle ?? '',
      HappyClients: counter.HappyClients ?? '',
      Cities: counter.Cities ?? '',
      ClientSatisfaction: counter.ClientSatisfaction ?? '',
    })
  }, [counter])

  const handleChange = (field: keyof CounterPayload, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      if (counter) {
        await updateCounter({ id: counter._id, data: formData }).unwrap()
        toast.success('Counter updated successfully')
      } else {
        await createCounter(formData).unwrap()
        toast.success('Counter created successfully')
      }
      // no manual refetch: the mutations invalidate the Counter tags
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  if (isLoading) {
    return <div>Loading...</div>
  }

  const busy = creating || updating

  return (
    <form onSubmit={handleSubmit}>
      <Card>
        <CardHeader>
          <CardTitle as="h4">Counter</CardTitle>
        </CardHeader>
        <CardBody>
          <Row>
            {FIELDS.map(({ name, label, md }) => (
              <Col md={md} key={name}>
                <div className="mb-3">
                  <label className="form-label" htmlFor={name}>
                    {label}*
                  </label>
                  <input
                    id={name}
                    type="text"
                    className="form-control"
                    name={name}
                    value={formData[name]}
                    onChange={(e) => handleChange(name, e.target.value)}
                    required
                  />
                </div>
              </Col>
            ))}
          </Row>
        </CardBody>
      </Card>

      {/* Submit */}
      <button type="submit" className="btn btn-primary w-100 mt-1" disabled={busy}>
        {busy ? 'Please wait...' : counter?._id ? 'Update counter' : 'Create counter'}
      </button>
    </form>
  )
}

export default Counter
