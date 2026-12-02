'use client'

import React from 'react'
import { Badge, Card, CardBody, CardTitle, Col, Row } from 'react-bootstrap'
import { toast } from 'react-toastify'
import Swal from 'sweetalert2'

import IconifyIcon from '@/components/wrappers/IconifyIcon'

import AddTeam from './AddTeam'
import EditTeam from './EditTeam'
import { useDeleteTeamMutation, useGetTeamQuery } from '@/store/ourTeamApi'

const COLUMN_COUNT = 5

const OurTeam = () => {
  const { data: team = [], isLoading, isError, refetch } = useGetTeamQuery()
  const [deleteTeam, { isLoading: isDeleting }] = useDeleteTeamMutation()

  const handleDelete = async (id: string) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: 'You want to delete this team member?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#dc3545',
    })

    if (!result.isConfirmed) return

    try {
      await deleteTeam(id).unwrap()
      toast.success('Team member deleted successfully')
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
        <span>Failed to load team.</span>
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
            <CardTitle as="h4">Our Team</CardTitle>
            <AddTeam />
          </div>

          <CardBody>
            <div className="table-responsive">
              <table className="table table-hover table-bordered align-middle mb-0">
                <thead className="bg-light-subtle">
                  <tr>
                    <th>Sr No.</th>
                    <th>Member</th>
                    <th>Designation</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {team.length ? (
                    team.map((item, idx) => (
                      <tr key={item._id}>
                        <td>{idx + 1}</td>

                        <td>
                          <div className="d-flex align-items-center gap-2">
                            {item.image ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={item.image}
                                alt={item.name}
                                width={48}
                                height={48}
                                className="rounded-circle border bg-light"
                                style={{ objectFit: 'cover' }}
                              />
                            ) : (
                              <span className="text-muted">-</span>
                            )}
                            <span className="fw-semibold">{item.name}</span>
                          </div>
                        </td>

                        <td>{item.designation || '-'}</td>

                        <td>
                          <Badge bg={item.status === 'active' ? 'success' : 'secondary'} className="text-capitalize">
                            {item.status}
                          </Badge>
                        </td>

                        <td>
                          <div className="d-flex gap-2">
                            <EditTeam item={item} />
                            <button
                              type="button"
                              className="btn btn-soft-danger btn-sm"
                              onClick={() => handleDelete(item._id)}
                              disabled={isDeleting}
                              aria-label={`Delete ${item.name}`}>
                              <IconifyIcon icon="solar:trash-bin-minimalistic-2-broken" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={COLUMN_COUNT} className="text-center py-4">
                        No team members found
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

export default OurTeam
