'use client'

import React from 'react'
import { Badge, Card, CardBody, CardTitle, Col, Row } from 'react-bootstrap'
import { toast } from 'react-toastify'
import Swal from 'sweetalert2'

import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { useDeleteServiceMutation, useGetServicesQuery } from '@/store/servicesApi'
import AddServices from './AddServices'
import EditServices from './EditServices'

const COLUMN_COUNT = 8

const Thumb = ({ src, alt }: { src?: string; alt: string }) =>
  src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} width={64} height={48} className="rounded border bg-light" style={{ objectFit: 'contain' }} />
  ) : (
    <span className="text-muted">-</span>
  )

const Services = () => {
  const { data: services = [], isLoading, isError, refetch } = useGetServicesQuery()
  const [deleteService, { isLoading: isDeleting }] = useDeleteServiceMutation()

  const handleDelete = async (id: string) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: 'You want to delete this service? Its images will be removed too.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#dc3545',
    })

    if (!result.isConfirmed) return

    try {
      await deleteService(id).unwrap()
      toast.success('Service deleted successfully')
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  if (isLoading) {
    return (
      <div className="py-5 text-center">
        <div className="spinner-border text-primary" role="status" />
        <div className="mt-2">Loading services...</div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="alert alert-danger d-flex justify-content-between align-items-center">
        <span>Failed to load services.</span>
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
            <CardTitle as="h4">All Services</CardTitle>
            <AddServices />
          </div>

          <CardBody>
            <div className="table-responsive">
              <table className="table table-hover table-bordered align-middle mb-0">
                <thead className="bg-light-subtle">
                  <tr>
                    <th>Sr No.</th>
                    <th>Icon</th>
                    <th>Title</th>
                    <th>Short Desc</th>
                    <th>Vector</th>
                    <th>Image</th>
                    <th>Content</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {services.length ? (
                    services.map((item, idx) => (
                      <tr key={item._id}>
                        <td>{idx + 1}</td>

                        <td className="text-center">{item.icon ? <IconifyIcon icon={item.icon} className="fs-24" /> : '-'}</td>

                        <td style={{ minWidth: 160 }}>
                          <div className="fw-semibold">{item.title}</div>
                          <small className="text-muted">{item.subtitle}</small>
                        </td>

                        <td style={{ minWidth: 220, maxWidth: 320 }}>
                          <div style={{ overflowWrap: 'anywhere' }}>{item.shortdesc || '-'}</div>
                        </td>

                        <td>
                          <Thumb src={item.vectorImg} alt={`${item.title} vector`} />
                        </td>
                        <td>
                          <Thumb src={item.img} alt={item.title} />
                        </td>

                        <td style={{ minWidth: 170 }}>
                          <div className="d-flex flex-wrap gap-1">
                            <Badge bg="primary-subtle" className="text-primary">
                              {item.keyPoints?.length ?? 0} key points
                            </Badge>
                            <Badge bg="primary-subtle" className="text-primary">
                              {item.whatsInclude?.length ?? 0} included
                            </Badge>
                            <Badge bg="primary-subtle" className="text-primary">
                              {item.places?.length ?? 0} places
                            </Badge>
                            <Badge bg="primary-subtle" className="text-primary">
                              {item.howItWorks?.length ?? 0} steps
                            </Badge>
                          </div>
                        </td>

                        <td>
                          <div className="d-flex gap-2">
                            <EditServices item={item} />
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
                        No services found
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

export default Services
