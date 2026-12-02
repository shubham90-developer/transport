'use client'

import React from 'react'
import { Badge, Card, CardBody, CardTitle, Col, Row } from 'react-bootstrap'
import { toast } from 'react-toastify'
import Swal from 'sweetalert2'

import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { useDeleteHomeBannerMutation, useGetHomeBannerQuery } from '@/store/homeBanner'
import AddHomeDrawer from './AddHomeDrawer'
import EditHomeBannerDrawer from './EditHomeBannerDrawer'

const COLUMN_COUNT = 9

const isVideoUrl = (url: string) => url.includes('/video/upload/') || /\.(mp4|webm|mov|ogg)(\?.*)?$/i.test(url)

const Media = ({ image, video }: { image?: string; video?: string }) => {
  if (video && isVideoUrl(video)) {
    return <video key={video} src={video} width={120} height={70} muted controls preload="metadata" className="rounded" />
  }

  const src = image || video
  if (!src) return <span className="text-muted">No Media</span>

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="Banner" width={120} height={70} className="rounded object-fit-cover" />
  )
}

const HomeBanner = () => {
  const { data: homeBanner = [], isLoading, isError, refetch } = useGetHomeBannerQuery()
  const [deleteHomeBanner, { isLoading: isDeleting }] = useDeleteHomeBannerMutation()

  const banners = [...homeBanner].sort((a, b) => a.order - b.order)

  const handleDelete = async (id: string) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: 'You want to delete this Home Banner?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel',
    })

    if (!result.isConfirmed) return

    try {
      await deleteHomeBanner(id).unwrap()
      toast.success('Home Banner deleted successfully')
    } catch (error: any) {
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  if (isLoading) return <div>Loading...</div>

  if (isError) {
    return (
      <div className="alert alert-danger d-flex justify-content-between align-items-center">
        <span>Failed to load home banners.</span>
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
            <CardTitle as="h4">All Home Banner List</CardTitle>
            <AddHomeDrawer />
          </div>

          <CardBody>
            <div className="table-responsive">
              <table className="table table-hover table-bordered align-middle mb-0">
                <thead className="bg-light-subtle">
                  <tr>
                    <th>Order</th>
                    <th>Eyebrow</th>
                    <th>Title</th>
                    <th>Sub-Title / Highlight</th>
                    <th>Short Desc</th>
                    <th>CTA / Stats</th>
                    <th>Image / Video</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {banners.length ? (
                    banners.map((item) => (
                      <tr key={item._id}>
                        <td>{item.order}</td>

                        <td style={{ minWidth: 120 }}>{item.eyebrow || '-'}</td>

                        <td style={{ minWidth: 200 }}>
                          <div className="fw-semibold">
                            {item.title?.line1} <span className="text-primary">{item.title?.highlight}</span> {item.title?.line2}
                          </div>
                        </td>

                        <td style={{ minWidth: 180 }}>
                          <div>{item.subTitle || '-'}</div>
                          <small className="text-muted">{item.highlight}</small>
                        </td>

                        <td style={{ minWidth: 200, maxWidth: 280 }}>
                          <div style={{ overflowWrap: 'anywhere' }}>{item.shortDesc || '-'}</div>
                        </td>

                        <td style={{ minWidth: 150 }}>
                          <div>{item.cta || '-'}</div>
                          {item.ctaNote && <small className="text-muted d-block">{item.ctaNote}</small>}
                          <Badge bg="primary-subtle" className="text-primary mt-1">
                            {item.stats?.length ?? 0} stats
                          </Badge>
                        </td>

                        <td>
                          <Media image={item.bgImage} video={item.bgVideo} />
                        </td>

                        <td>
                          <Badge bg={item.status === 'active' ? 'success' : 'secondary'} className="text-capitalize">
                            {item.status}
                          </Badge>
                        </td>

                        <td>
                          <div className="d-flex gap-2">
                            <EditHomeBannerDrawer item={item} />
                            <button
                              type="button"
                              className="btn btn-soft-danger btn-sm"
                              onClick={() => handleDelete(item._id)}
                              disabled={isDeleting}
                              aria-label="Delete home banner">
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

export default HomeBanner
