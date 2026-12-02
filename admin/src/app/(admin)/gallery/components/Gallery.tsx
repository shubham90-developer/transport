'use client'

import React from 'react'
import { Badge, Card, CardBody, CardTitle, Col, Row } from 'react-bootstrap'
import { toast } from 'react-toastify'
import Swal from 'sweetalert2'

import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { useDeleteGalleryMutation, useGetGalleryQuery } from '@/store/galleryApi'
import AddGalleryDrawer from './AddGalleryDrawer'
import EditGalleryDrawer from './EditGalleryDrawer'

const COLUMN_COUNT = 5

const Gallery = () => {
  const { data: gallery = [], isLoading, isError, refetch } = useGetGalleryQuery()
  const [deleteGallery, { isLoading: isDeleting }] = useDeleteGalleryMutation()

  const handleDelete = async (id: string) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: 'You want to delete this gallery item?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel',
    })

    if (!result.isConfirmed) return

    try {
      await deleteGallery(id).unwrap()
      toast.success('Gallery item deleted successfully')
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  if (isLoading) return <div>Loading...</div>

  if (isError) {
    return (
      <div className="alert alert-danger d-flex justify-content-between align-items-center">
        <span>Failed to load gallery.</span>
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
            <CardTitle as="h4">All Gallery List</CardTitle>
            <AddGalleryDrawer />
          </div>

          <CardBody>
            <div className="table-responsive">
              <table className="table table-hover table-bordered align-middle mb-0">
                <thead className="bg-light-subtle">
                  <tr>
                    <th>#</th>
                    <th>Image</th>
                    <th>Video</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {gallery.length ? (
                    gallery.map((item, index) => (
                      <tr key={item._id}>
                        <td>{index + 1}</td>

                        <td>
                          {item.img ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={item.img} alt="Gallery" width={120} height={70} className="rounded object-fit-cover" />
                          ) : (
                            <span className="text-muted">No Image</span>
                          )}
                        </td>

                        <td>
                          {item.video ? (
                            <video key={item.video} src={item.video} width={120} height={70} muted controls preload="metadata" className="rounded" />
                          ) : (
                            <span className="text-muted">No Video</span>
                          )}
                        </td>

                        <td>
                          <Badge bg={item.status === 'active' ? 'success' : 'secondary'} className="text-capitalize">
                            {item.status}
                          </Badge>
                        </td>

                        <td>
                          <div className="d-flex gap-2">
                            <EditGalleryDrawer item={item} />
                            <button
                              type="button"
                              className="btn btn-soft-danger btn-sm"
                              onClick={() => handleDelete(item._id)}
                              disabled={isDeleting}
                              aria-label="Delete gallery item">
                              <IconifyIcon icon="solar:trash-bin-minimalistic-2-broken" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={COLUMN_COUNT} className="text-center py-4">
                        No data found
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

export default Gallery
