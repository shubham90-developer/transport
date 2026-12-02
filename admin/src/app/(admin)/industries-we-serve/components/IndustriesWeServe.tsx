'use client'

import React from 'react'
import { Badge, Card, CardBody, CardTitle, Col, Row } from 'react-bootstrap'
import { toast } from 'react-toastify'
import Swal from 'sweetalert2'

import IconifyIcon from '@/components/wrappers/IconifyIcon'

import AddIndustriesWeServe from './AddIndustriesWeServe'
import EditIndustriesWeServe from './EditIndustriesWeServe'
import { useDeleteIndustriesWeServeMutation, useGetIndustriesWeServeQuery } from '@/store/IndustriesWeServeApi'

const COLUMN_COUNT = 6

const Thumb = ({ src, alt }: { src?: string; alt: string }) =>
  src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} width={40} height={40} className="rounded border bg-light" style={{ objectFit: 'cover' }} />
  ) : (
    <span className="text-muted">-</span>
  )

const IndustriesWeServe = () => {
  const { data: items = [], isLoading, isError, refetch } = useGetIndustriesWeServeQuery()
  const [deleteItem, { isLoading: isDeleting }] = useDeleteIndustriesWeServeMutation()

  const handleDelete = async (id: string) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: 'You want to delete this entry? Its images will be removed too.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#dc3545',
    })

    if (!result.isConfirmed) return

    try {
      await deleteItem(id).unwrap()
      toast.success('Deleted successfully')
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  if (isLoading) {
    return (
      <div className="py-5 text-center">
        <div className="spinner-border text-primary" role="status" />
        <div className="mt-2">Loading...</div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="alert alert-danger d-flex justify-content-between align-items-center">
        <span>Failed to load industries.</span>
        <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => refetch()}>
          Retry
        </button>
      </div>
    )
  }

  return (
    <Row>
      <Col xl={12}>
        <Card>
          <div className="d-flex card-header justify-content-between align-items-center">
            <CardTitle as="h4">Industries We Serve</CardTitle>
            <AddIndustriesWeServe />
          </div>

          <CardBody>
            <div className="table-responsive">
              <table className="table table-hover table-bordered align-middle mb-0">
                <thead className="bg-light-subtle">
                  <tr>
                    <th>Sr No.</th>
                    <th>Title</th>
                    <th>Short Desc</th>
                    <th>Title Desc</th>
                    <th>Industries</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {items.length ? (
                    items.map((item, idx) => (
                      <tr key={item._id}>
                        <td>{idx + 1}</td>

                        <td style={{ minWidth: 160 }}>
                          <div className="fw-semibold">{item.title}</div>
                          <small className="text-muted">{item.subtitle}</small>
                        </td>

                        <td style={{ minWidth: 200, maxWidth: 280 }}>
                          <div style={{ overflowWrap: 'anywhere' }}>{item.shortdesc || '-'}</div>
                        </td>

                        <td style={{ minWidth: 200, maxWidth: 280 }}>
                          <div style={{ overflowWrap: 'anywhere' }}>{item.titleDesc || '-'}</div>
                        </td>

                        <td style={{ minWidth: 200 }}>
                          <Badge bg="primary-subtle" className="text-primary mb-2">
                            {item.industries?.length ?? 0} industries
                          </Badge>
                          <div className="d-flex flex-wrap gap-1">
                            {item.industries?.slice(0, 5).map((ind, i) => <Thumb key={i} src={ind.img} alt={ind.title} />)}
                          </div>
                        </td>

                        <td>
                          <div className="d-flex gap-2">
                            <EditIndustriesWeServe item={item} />
                            <button
                              type="button"
                              className="btn btn-soft-danger btn-sm"
                              onClick={() => handleDelete(item._id)}
                              disabled={isDeleting}
                              aria-label={`Delete ${item.title}`}>
                              <IconifyIcon icon="solar:trash-bin-minimalistic-2-broken" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={COLUMN_COUNT} className="text-center py-4">
                        No entries found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardBody>
        </Card>
      </Col>
    </Row>
  )
}

export default IndustriesWeServe
