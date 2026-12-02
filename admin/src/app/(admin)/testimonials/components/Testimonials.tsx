'use client'

import React, { useEffect, useMemo, useState } from 'react'
import { Card, CardBody, CardTitle, Col, Row } from 'react-bootstrap'

import IconifyIcon from '@/components/wrappers/IconifyIcon'

import AddTestimonials from './AddTestimonials'
import EditTestimonials from './EditTestimonials'

import { useDeleteTestimonialMutation, useGetTestimonialsQuery } from '@/store/testimonialsApi'

import Swal from 'sweetalert2'
import { toast } from 'react-toastify'

const Testimonials = () => {
  const { data: testimonialData = [], isLoading, isError } = useGetTestimonialsQuery()

  const [deleteTestimonial, { isLoading: isDeleting }] = useDeleteTestimonialMutation()

  // ---------- search / pagination / selection ----------
  const [search, setSearch] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)
  const [selectedIds, setSelectedIds] = useState<string[]>([])

  // ---------- filter ----------
  const filteredData = useMemo(() => {
    const keyword = search.trim().toLowerCase()
    if (!keyword) return testimonialData

    return testimonialData.filter((item) => {
      return (
        (item.clientName ?? '').toLowerCase().includes(keyword) ||
        (item.designation ?? '').toLowerCase().includes(keyword) ||
        (item.desc ?? '').toLowerCase().includes(keyword)
      )
    })
  }, [testimonialData, search])

  // ---------- pagination data ----------
  const totalPages = Math.ceil(filteredData.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const paginatedData = filteredData.slice(startIndex, endIndex)

  // Step back if the current page no longer exists (e.g. after deleting)
  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) setCurrentPage(totalPages)
  }, [totalPages, currentPage])

  // ---------- handlers ----------
  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value)
    setCurrentPage(1)
  }

  const handleSelectRow = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]))
  }

  const currentPageIds: string[] = paginatedData.map((item) => item._id)
  const isCurrentPageSelected = currentPageIds.length > 0 && currentPageIds.every((id) => selectedIds.includes(id))

  const handleSelectAll = () => {
    if (isCurrentPageSelected) {
      setSelectedIds((prev) => prev.filter((id) => !currentPageIds.includes(id)))
    } else {
      setSelectedIds((prev) => [...new Set([...prev, ...currentPageIds])])
    }
  }

  // ---------- single delete ----------
  const handleDelete = async (id: string) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: 'You want to delete this testimonial?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel',
    })

    if (!result.isConfirmed) return

    try {
      await deleteTestimonial(id).unwrap()
      setSelectedIds((prev) => prev.filter((item) => item !== id))
      toast.success('Testimonial deleted successfully')
    } catch (error: any) {
      console.error(error)
      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  // ---------- bulk delete (parallel single deletes, reports partial failures) ----------
  const handleBulkDelete = async () => {
    if (!selectedIds.length) {
      toast.info('Please select at least one testimonial')
      return
    }

    const result = await Swal.fire({
      title: 'Are you sure?',
      text: `You want to delete ${selectedIds.length} selected testimonial(s)?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete them!',
      cancelButtonText: 'Cancel',
    })

    if (!result.isConfirmed) return

    const ids = [...selectedIds]
    const results = await Promise.allSettled(ids.map((id) => deleteTestimonial(id).unwrap()))

    const deletedIds = ids.filter((_, i) => results[i].status === 'fulfilled')
    const failedCount = ids.length - deletedIds.length

    // Failed ones stay selected so the user can retry
    setSelectedIds((prev) => prev.filter((id) => !deletedIds.includes(id)))

    if (deletedIds.length) toast.success(`${deletedIds.length} testimonial(s) deleted successfully`)
    if (failedCount) toast.error(`${failedCount} testimonial(s) could not be deleted`)
  }

  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) return
    setCurrentPage(page)
  }

  const handleItemsPerPage = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setItemsPerPage(Number(e.target.value))
    setCurrentPage(1)
  }

  // ---------- page numbers ----------
  const pageNumbers = useMemo(() => {
    const pages: number[] = []
    const maxVisible = 5

    let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2))
    let endPage = startPage + maxVisible - 1

    if (endPage > totalPages) {
      endPage = totalPages
      startPage = Math.max(1, endPage - maxVisible + 1)
    }

    for (let i = startPage; i <= endPage; i++) pages.push(i)
    return pages
  }, [currentPage, totalPages])

  // ---------- loading / error ----------
  if (isLoading) {
    return (
      <div className="py-5 text-center">
        <div className="spinner-border text-primary" />
        <div className="mt-2">Loading testimonials...</div>
      </div>
    )
  }

  if (isError) {
    return <div className="alert alert-danger">Unable to load testimonial data.</div>
  }

  return (
    <Row>
      <Col xl={12}>
        <Card>
          {/* HEADER */}
          <div className="card-header">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
              <CardTitle as="h4" className="mb-0">
                All Testimonials List
              </CardTitle>

              <div className="d-flex align-items-center gap-2">
                {selectedIds.length > 0 && (
                  <button type="button" className="btn btn-danger d-flex align-items-center gap-2" disabled={isDeleting} onClick={handleBulkDelete}>
                    <IconifyIcon icon="solar:trash-bin-minimalistic-2-broken" />
                    Delete Selected ({selectedIds.length})
                  </button>
                )}

                <AddTestimonials />
              </div>
            </div>
          </div>

          <CardBody>
            {/* SEARCH + PER PAGE */}
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-3">
              <div className="position-relative" style={{ width: '320px', maxWidth: '100%' }}>
                <IconifyIcon
                  icon="solar:magnifer-broken"
                  className="position-absolute top-50 translate-middle-y"
                  style={{ left: 12, fontSize: 18, zIndex: 2 }}
                />

                <input
                  type="text"
                  className="form-control"
                  value={search}
                  onChange={handleSearch}
                  placeholder="Search testimonials..."
                  style={{ paddingLeft: 38 }}
                />
              </div>

              <div className="d-flex align-items-center gap-2">
                <label className="mb-0 text-muted">Show</label>

                <select className="form-select" value={itemsPerPage} onChange={handleItemsPerPage} style={{ width: '90px' }}>
                  <option value="5">5</option>
                  <option value="10">10</option>
                  <option value="20">20</option>
                  <option value="50">50</option>
                </select>
              </div>
            </div>

            {/* TABLE */}
            <div className="table-responsive">
              <table className="table table-hover table-bordered align-middle mb-0">
                <thead className="bg-light-subtle">
                  <tr>
                    <th style={{ width: '50px' }} className="text-center">
                      <input type="checkbox" className="form-check-input" checked={isCurrentPageSelected} onChange={handleSelectAll} />
                    </th>
                    <th style={{ width: '80px' }}>Sr No.</th>
                    <th style={{ width: '90px' }}>Image</th>
                    <th>Client Name</th>
                    <th>Designation</th>
                    <th>Description</th>
                    <th style={{ width: '100px' }}>Rating</th>
                    <th style={{ width: '130px' }}>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {paginatedData.length ? (
                    paginatedData.map((item, idx) => {
                      const isSelected = selectedIds.includes(item._id)

                      return (
                        <tr key={item._id} className={isSelected ? 'table-active' : ''}>
                          <td className="text-center">
                            <input type="checkbox" className="form-check-input" checked={isSelected} onChange={() => handleSelectRow(item._id)} />
                          </td>

                          <td>{startIndex + idx + 1}</td>

                          <td>
                            {item.img ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={item.img} alt={item.clientName} style={{ width: 56, height: 56, objectFit: 'cover', borderRadius: '50%' }} />
                            ) : (
                              <span className="text-muted">-</span>
                            )}
                          </td>

                          <td>{item.clientName || <span className="text-muted">-</span>}</td>

                          <td>{item.designation || <span className="text-muted">-</span>}</td>

                          <td>
                            <div style={{ maxWidth: '400px', whiteSpace: 'normal', wordBreak: 'break-word' }}>
                              {item.desc || <span className="text-muted">-</span>}
                            </div>
                          </td>

                          <td>{item.rating ? `${item.rating} / 5` : <span className="text-muted">-</span>}</td>

                          <td>
                            <div className="d-flex gap-2">
                              <EditTestimonials item={item} />

                              <button
                                type="button"
                                className="btn btn-soft-danger btn-sm"
                                disabled={isDeleting}
                                onClick={() => handleDelete(item._id)}>
                                <IconifyIcon icon="solar:trash-bin-minimalistic-2-broken" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })
                  ) : (
                    <tr>
                      <td colSpan={8} className="text-center py-5">
                        <IconifyIcon icon="solar:magnifer-broken" style={{ fontSize: 32 }} />
                        <div className="mt-2">{search ? 'No testimonial found for your search' : 'No testimonial data found'}</div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* PAGINATION */}
            {filteredData.length > 0 && (
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mt-4">
                <div className="text-muted">
                  Showing <strong>{startIndex + 1}</strong> to <strong>{Math.min(endIndex, filteredData.length)}</strong> of{' '}
                  <strong>{filteredData.length}</strong> entries
                </div>

                {totalPages > 1 && (
                  <nav>
                    <ul className="pagination mb-0">
                      <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                        <button type="button" className="page-link" onClick={() => handlePageChange(currentPage - 1)}>
                          Previous
                        </button>
                      </li>

                      {pageNumbers[0] > 1 && (
                        <>
                          <li className="page-item">
                            <button type="button" className="page-link" onClick={() => handlePageChange(1)}>
                              1
                            </button>
                          </li>

                          {pageNumbers[0] > 2 && (
                            <li className="page-item disabled">
                              <span className="page-link">...</span>
                            </li>
                          )}
                        </>
                      )}

                      {pageNumbers.map((page) => (
                        <li key={page} className={`page-item ${currentPage === page ? 'active' : ''}`}>
                          <button type="button" className="page-link" onClick={() => handlePageChange(page)}>
                            {page}
                          </button>
                        </li>
                      ))}

                      {pageNumbers[pageNumbers.length - 1] < totalPages && (
                        <>
                          {pageNumbers[pageNumbers.length - 1] < totalPages - 1 && (
                            <li className="page-item disabled">
                              <span className="page-link">...</span>
                            </li>
                          )}

                          <li className="page-item">
                            <button type="button" className="page-link" onClick={() => handlePageChange(totalPages)}>
                              {totalPages}
                            </button>
                          </li>
                        </>
                      )}

                      <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                        <button type="button" className="page-link" onClick={() => handlePageChange(currentPage + 1)}>
                          Next
                        </button>
                      </li>
                    </ul>
                  </nav>
                )}
              </div>
            )}
          </CardBody>
        </Card>
      </Col>
    </Row>
  )
}

export default Testimonials
