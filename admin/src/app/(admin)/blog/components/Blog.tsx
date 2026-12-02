'use client'

import React from 'react'
import { Badge, Card, CardBody, CardTitle, Col, Row } from 'react-bootstrap'
import { toast } from 'react-toastify'
import Swal from 'sweetalert2'

import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { useDeleteBlogMutation, useGetBlogsQuery } from '@/store/blogApi'
import AddBlog from './AddBlog'
import EditBlog from './EditBlog'

const COLUMN_COUNT = 6

const Blog = () => {
  const { data: blogs = [], isLoading, isError, refetch } = useGetBlogsQuery()
  const [deleteBlog, { isLoading: isDeleting }] = useDeleteBlogMutation()

  const handleDelete = async (id: string) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: 'You want to delete this blog?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#dc3545',
    })

    if (!result.isConfirmed) return

    try {
      await deleteBlog(id).unwrap()
      toast.success('Blog deleted successfully')
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  if (isLoading) return <div>Loading...</div>

  if (isError) {
    return (
      <div className="alert alert-danger d-flex justify-content-between align-items-center">
        <span>Failed to load blogs.</span>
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
            <CardTitle as="h4">All Blogs</CardTitle>
            <AddBlog />
          </div>

          <CardBody>
            <div className="table-responsive">
              <table className="table table-hover table-bordered align-middle mb-0">
                <thead className="bg-light-subtle">
                  <tr>
                    <th>Sr No.</th>
                    <th>Image</th>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {blogs.length ? (
                    blogs.map((item, idx) => (
                      <tr key={item._id}>
                        <td>{idx + 1}</td>

                        <td>
                          {item.img ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={item.img}
                              alt={item.title}
                              width={96}
                              height={64}
                              className="rounded border bg-light"
                              style={{ objectFit: 'cover' }}
                            />
                          ) : (
                            <span className="text-muted">-</span>
                          )}
                        </td>

                        <td style={{ minWidth: 220, maxWidth: 320 }}>
                          <div className="fw-semibold">{item.title}</div>
                          <small className="text-muted d-block">{item.subtitle}</small>
                          <Badge bg="primary-subtle" className="text-primary mt-1">
                            {item.badge}
                          </Badge>
                        </td>

                        <td>{item.category || '-'}</td>

                        <td>
                          <Badge bg={item.status === 'active' ? 'success' : 'secondary'} className="text-capitalize">
                            {item.status}
                          </Badge>
                        </td>

                        <td>
                          <div className="d-flex gap-2">
                            <EditBlog item={item} />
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
                        No blogs found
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

export default Blog
