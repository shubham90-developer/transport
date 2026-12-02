'use client'

import React, { useEffect, useMemo, useState } from 'react'
import { Badge, Card, CardBody, CardFooter, CardTitle, Col, Modal, Row } from 'react-bootstrap'
import Swal from 'sweetalert2'
import { toast } from 'react-toastify'

import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { IServiceInquiry, Urgency, useDeleteServiceInquiryMutation, useGetServiceInquiriesQuery } from '@/store/serviceInquiryApi'

// ---------- helpers ----------

// Handles ISO dates and the backend's en-IN format ("25/11/2026, 3:30:00 pm", already IST).
const parseDate = (value?: string): Date | null => {
  if (!value) return null

  const m = value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4}),?\s+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*([ap]m)?/i)

  if (!m) {
    const direct = new Date(value)
    return Number.isNaN(direct.getTime()) ? null : direct
  }

  const [, day, month, year, h, minute, second = '0', meridiem] = m
  let hour = Number(h)

  if (meridiem) {
    const isPm = meridiem.toLowerCase() === 'pm'
    if (isPm && hour < 12) hour += 12
    if (!isPm && hour === 12) hour = 0
  }

  const pad = (n: string | number) => String(n).padStart(2, '0')
  const date = new Date(`${year}-${pad(month)}-${pad(day)}T${pad(hour)}:${minute}:${pad(second)}+05:30`)

  return Number.isNaN(date.getTime()) ? null : date
}

const formatDateTime = (value?: string) => {
  const date = parseDate(value)
  if (!date) return '-'

  return date.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  })
}

const formatDateOnly = (value?: string) => {
  const date = parseDate(value)
  if (!date) return '-'

  return date.toLocaleDateString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

const URGENCY: Record<Urgency, { label: string; bg: string }> = {
  urgent: { label: 'Urgent', bg: 'danger' },
  not_urgent: { label: 'Not so urgent', bg: 'warning' },
  just_checking: { label: 'Just checking', bg: 'secondary' },
}

const WORKFORCE: Record<string, string> = {
  professional: 'Professional',
  'non-professional': 'Non-professional',
}

const GENDER: Record<string, string> = {
  male: 'Male',
  female: 'Female',
  any: 'Any',
}

const formatBudget = (item: IServiceInquiry) =>
  `₹${Number(item.budget ?? 0).toLocaleString('en-IN')} / ${item.budgetType === 'yearly' ? 'Year' : 'Month'}`

const fileName = (url: string) => {
  try {
    return decodeURIComponent(url.split('/').pop()?.split('?')[0] || 'Document')
  } catch {
    return 'Document'
  }
}

const UrgencyBadge = ({ value }: { value: Urgency }) => {
  const cfg = URGENCY[value]
  return cfg ? (
    <Badge bg={cfg.bg} className={cfg.bg === 'warning' ? 'text-dark' : ''}>
      {cfg.label}
    </Badge>
  ) : (
    <span>-</span>
  )
}

// ---------- modal pieces ----------

const Field = ({ label, children, full = false }: { label: string; children?: React.ReactNode; full?: boolean }) => (
  <Col xs={12} sm={full ? 12 : 6} className="mb-3">
    <div className="fw-bold text-dark mb-1" style={{ fontSize: 13, letterSpacing: 0.3 }}>
      {label}
    </div>
    <div
      className="border rounded-2 px-3 py-2 bg-white text-dark"
      style={{ fontSize: 15, fontWeight: 500, minHeight: 40, overflowWrap: 'anywhere', whiteSpace: 'pre-wrap' }}>
      {children || <span className="text-secondary">-</span>}
    </div>
  </Col>
)

const Section = ({ icon, title, children }: { icon: string; title: string; children: React.ReactNode }) => (
  <div className="border rounded-3 bg-white mb-3 overflow-hidden">
    <div className="d-flex align-items-center gap-2 px-3 py-2 border-bottom bg-primary-subtle">
      <IconifyIcon icon={icon} className="text-primary fs-18" />
      <h6 className="mb-0 fw-bold text-dark text-uppercase" style={{ fontSize: 13, letterSpacing: 0.6 }}>
        {title}
      </h6>
    </div>
    <div className="p-3 pb-0">
      <Row>{children}</Row>
    </div>
  </div>
)

const link = (href?: string, text?: string) =>
  href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className="fw-semibold">
      {text || href}
    </a>
  ) : null

// ---------- page ----------

const ServiceEnquires = () => {
  const { data: inquiries = [], isLoading, isError, refetch } = useGetServiceInquiriesQuery()
  const [deleteInquiry, { isLoading: isDeleting }] = useDeleteServiceInquiryMutation()

  const [search, setSearch] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [itemPerPage, setItemPerPage] = useState(10)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [viewItem, setViewItem] = useState<IServiceInquiry | null>(null)

  const filteredData = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return inquiries

    return inquiries.filter((item) =>
      [item.fullName, item.email, item.mobile, item.companyName, item.city, item.state, ...(item.services ?? []).map((s) => s.title)].some((value) =>
        String(value ?? '')
          .toLowerCase()
          .includes(query),
      ),
    )
  }, [inquiries, search])

  const totalPages = Math.ceil(filteredData.length / itemPerPage)
  const startIndex = (currentPage - 1) * itemPerPage
  const currentItems = filteredData.slice(startIndex, startIndex + itemPerPage)
  const currentPageIds = currentItems.map((item) => item._id)
  const isAllCurrentPageSelected = currentPageIds.length > 0 && currentPageIds.every((id) => selectedIds.includes(id))

  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) setCurrentPage(totalPages)
    if (totalPages === 0 && currentPage !== 1) setCurrentPage(1)
  }, [totalPages, currentPage])

  useEffect(() => {
    const existingIds = new Set(inquiries.map((item) => item._id))
    setSelectedIds((previous) => previous.filter((id) => existingIds.has(id)))
  }, [inquiries])

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value)
    setCurrentPage(1)
  }

  const handleSelectOne = (id: string, checked: boolean) => {
    setSelectedIds((previous) => (checked ? [...new Set([...previous, id])] : previous.filter((item) => item !== id)))
  }

  const handleSelectAll = (checked: boolean) => {
    setSelectedIds((previous) => (checked ? [...new Set([...previous, ...currentPageIds])] : previous.filter((id) => !currentPageIds.includes(id))))
  }

  const handleDelete = async (id: string) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: 'You want to delete this service enquiry?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#dc3545',
    })

    if (!result.isConfirmed) return

    try {
      await deleteInquiry(id).unwrap()
      setSelectedIds((previous) => previous.filter((item) => item !== id))
      setViewItem((current) => (current?._id === id ? null : current))
      toast.success('Service enquiry deleted successfully')
      await refetch()
    } catch (error: any) {
      console.error('Delete service enquiry error:', error)
      toast.error(error?.data?.message || 'Failed to delete service enquiry')
    }
  }

  const handleBulkDelete = async () => {
    if (!selectedIds.length) {
      toast.warning('Please select at least one enquiry')
      return
    }

    const idsToDelete = [...selectedIds]

    const result = await Swal.fire({
      title: 'Delete selected enquiries?',
      text: `You are about to delete ${idsToDelete.length} selected ${idsToDelete.length === 1 ? 'enquiry' : 'enquiries'}.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete selected',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#dc3545',
    })

    if (!result.isConfirmed) return

    try {
      const results = await Promise.allSettled(idsToDelete.map((id) => deleteInquiry(id).unwrap()))
      const succeeded = results.filter((r) => r.status === 'fulfilled').length
      const failed = results.length - succeeded

      setSelectedIds((previous) => previous.filter((id) => !idsToDelete.includes(id)))

      if (succeeded > 0) toast.success(`${succeeded} ${succeeded === 1 ? 'enquiry' : 'enquiries'} deleted successfully`)
      if (failed > 0) toast.error(`${failed} ${failed === 1 ? 'enquiry' : 'enquiries'} could not be deleted`)

      await refetch()
    } catch (error: any) {
      console.error('Bulk delete error:', error)
      toast.error(error?.data?.message || 'Bulk delete failed')
    }
  }

  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) return
    setCurrentPage(page)
  }

  const pageNumbers = useMemo(() => {
    const maxVisiblePages = 5
    const startPage = Math.max(1, Math.min(currentPage - 2, totalPages - maxVisiblePages + 1))
    const endPage = Math.min(totalPages, startPage + maxVisiblePages - 1)
    return Array.from({ length: Math.max(0, endPage - startPage + 1) }, (_, index) => startPage + index)
  }, [currentPage, totalPages])

  if (isLoading) {
    return (
      <div className="py-5 text-center">
        <div className="spinner-border text-primary" role="status" />
        <div className="mt-2">Loading service enquiries...</div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="alert alert-danger d-flex justify-content-between align-items-center">
        <span>Failed to load service enquiries.</span>
        <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => refetch()}>
          Retry
        </button>
      </div>
    )
  }

  return (
    <>
      <Row>
        <Col xl={12}>
          <Card>
            <div className="card-header d-flex justify-content-between align-items-center flex-wrap gap-3">
              <div>
                <CardTitle as="h4" className="mb-1">
                  Service Enquiries
                </CardTitle>
                <small className="text-muted">Total {filteredData.length} enquiries</small>
              </div>

              <div className="d-flex align-items-center gap-2 flex-wrap">
                {selectedIds.length > 0 && (
                  <button
                    type="button"
                    className="btn btn-danger btn-sm d-flex align-items-center gap-1"
                    onClick={handleBulkDelete}
                    disabled={isDeleting}>
                    <IconifyIcon icon="solar:trash-bin-minimalistic-2-bold" />
                    Delete Selected ({selectedIds.length})
                  </button>
                )}

                <select
                  aria-label="Items per page"
                  className="form-select form-select-sm"
                  style={{ width: 80 }}
                  value={itemPerPage}
                  onChange={(e) => {
                    setItemPerPage(Number(e.target.value))
                    setCurrentPage(1)
                  }}>
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                </select>

                <div className="position-relative">
                  <input
                    type="search"
                    value={search}
                    onChange={handleSearch}
                    className="form-control form-control-sm ps-4"
                    placeholder="Search enquiries..."
                    autoComplete="off"
                  />
                  <span className="position-absolute top-50 start-0 translate-middle-y ms-2 text-muted">
                    <IconifyIcon icon="solar:magnifer-linear" />
                  </span>
                </div>
              </div>
            </div>

            <CardBody>
              <div className="table-responsive">
                <table className="table table-hover table-bordered align-middle mb-0">
                  <thead className="bg-light-subtle">
                    <tr>
                      <th className="text-center" style={{ width: 45 }}>
                        <input
                          type="checkbox"
                          className="form-check-input"
                          aria-label="Select all enquiries on this page"
                          checked={isAllCurrentPageSelected}
                          onChange={(e) => handleSelectAll(e.target.checked)}
                        />
                      </th>
                      <th className="text-nowrap">Sr. No.</th>
                      <th className="text-nowrap">Selected Services</th>
                      <th className="text-nowrap">Full Name</th>
                      <th className="text-nowrap">Mobile</th>
                      <th className="text-nowrap">Email</th>
                      <th className="text-nowrap">Urgency</th>
                      <th className="text-nowrap">Date</th>
                      <th className="text-center">Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {currentItems.length > 0 ? (
                      currentItems.map((item, index) => (
                        <tr key={item._id}>
                          <td className="text-center">
                            <input
                              type="checkbox"
                              className="form-check-input"
                              aria-label={`Select ${item.fullName}`}
                              checked={selectedIds.includes(item._id)}
                              onChange={(e) => handleSelectOne(item._id, e.target.checked)}
                            />
                          </td>

                          <td>{startIndex + index + 1}</td>

                          <td style={{ minWidth: 180 }}>
                            <div className="d-flex flex-wrap gap-1">
                              {(item.services ?? []).length > 0
                                ? item.services.map((s) => (
                                    <Badge key={s._id} bg="primary-subtle" className="text-primary fw-medium">
                                      {s.title}
                                    </Badge>
                                  ))
                                : '-'}
                            </div>
                          </td>

                          <td className="text-nowrap">{item.fullName || '-'}</td>
                          <td className="text-nowrap">{item.mobile || '-'}</td>
                          <td>{item.email ? <a href={`mailto:${item.email}`}>{item.email}</a> : '-'}</td>
                          <td>
                            <UrgencyBadge value={item.requirements} />
                          </td>
                          <td className="text-nowrap">{formatDateTime(item.createdAt)}</td>

                          <td className="text-center text-nowrap">
                            <button
                              type="button"
                              className="btn btn-soft-primary btn-sm me-1"
                              title="View details"
                              aria-label={`View enquiry from ${item.fullName}`}
                              onClick={() => setViewItem(item)}>
                              <IconifyIcon icon="solar:eye-bold" />
                            </button>
                            <button
                              type="button"
                              className="btn btn-soft-danger btn-sm"
                              title="Delete enquiry"
                              aria-label={`Delete enquiry from ${item.fullName}`}
                              disabled={isDeleting}
                              onClick={() => handleDelete(item._id)}>
                              <IconifyIcon icon="solar:trash-bin-minimalistic-2-bold" />
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={9} className="text-center py-4">
                          {search ? 'No matching enquiries found' : 'No service enquiries found'}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardBody>

            {filteredData.length > 0 && (
              <CardFooter className="border-top">
                <div className="d-flex justify-content-between align-items-center flex-wrap gap-3">
                  <div className="text-muted small">
                    Showing {startIndex + 1} to {Math.min(startIndex + itemPerPage, filteredData.length)} of {filteredData.length} entries
                  </div>

                  {totalPages > 1 && (
                    <nav aria-label="Enquiry pagination">
                      <ul className="pagination pagination-sm mb-0">
                        <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                          <button type="button" className="page-link" disabled={currentPage === 1} onClick={() => handlePageChange(currentPage - 1)}>
                            Previous
                          </button>
                        </li>

                        {pageNumbers.map((page) => (
                          <li key={page} className={`page-item ${currentPage === page ? 'active' : ''}`}>
                            <button
                              type="button"
                              className="page-link"
                              aria-current={currentPage === page ? 'page' : undefined}
                              onClick={() => handlePageChange(page)}>
                              {page}
                            </button>
                          </li>
                        ))}

                        <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                          <button
                            type="button"
                            className="page-link"
                            disabled={currentPage === totalPages}
                            onClick={() => handlePageChange(currentPage + 1)}>
                            Next
                          </button>
                        </li>
                      </ul>
                    </nav>
                  )}
                </div>
              </CardFooter>
            )}
          </Card>
        </Col>
      </Row>

      {/* ---------- details modal ---------- */}
      <Modal show={!!viewItem} onHide={() => setViewItem(null)} size="lg" centered scrollable>
        {viewItem && (
          <>
            <Modal.Header closeButton className="border-bottom">
              <div>
                <Modal.Title as="h5" className="mb-2 fw-bold text-dark">
                  {viewItem.fullName}
                </Modal.Title>
                <div className="d-flex align-items-center gap-2 flex-wrap">
                  <UrgencyBadge value={viewItem.requirements} />
                  <span className="fw-semibold text-dark" style={{ fontSize: 13 }}>
                    Submitted: {formatDateTime(viewItem.createdAt)}
                  </span>
                </div>
              </div>
            </Modal.Header>

            <Modal.Body style={{ background: '#f4f6fa' }}>
              <Section icon="solar:case-minimalistic-bold-duotone" title="Selected Services">
                <Col xs={12} className="mb-3">
                  <div className="d-flex flex-wrap gap-2">
                    {(viewItem.services ?? []).length > 0 ? (
                      viewItem.services.map((s) => (
                        <Badge key={s._id} bg="primary" className="fw-semibold px-3 py-2" style={{ fontSize: 14 }}>
                          {s.title}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-secondary">-</span>
                    )}
                  </div>
                </Col>
              </Section>

              <Section icon="solar:clipboard-list-bold-duotone" title="Requirement">
                <Field label="Urgency">
                  <UrgencyBadge value={viewItem.requirements} />
                </Field>
                <Field label="Quantity (People)">{viewItem.qty}</Field>
                <Field label="Start Date">{formatDateOnly(viewItem.startDate)}</Field>
                <Field label="Type of Workforce">{WORKFORCE[viewItem.typeOfWorkforce] ?? viewItem.typeOfWorkforce}</Field>
                <Field label="Preferred Gender">{GENDER[viewItem.gender] ?? viewItem.gender}</Field>
                <Field label="Budget">{formatBudget(viewItem)}</Field>
              </Section>

              <Section icon="solar:user-circle-bold-duotone" title="Contact Details">
                <Field label="Full Name">{viewItem.fullName}</Field>
                <Field label="Email Address">{link(`mailto:${viewItem.email}`, viewItem.email)}</Field>
                <Field label="Mobile Number">{viewItem.mobile}</Field>
                <Field label="Alternate Number">{viewItem.alternateMobile}</Field>
              </Section>

              <Section icon="solar:buildings-2-bold-duotone" title="Company Details">
                <Field label="Company Name">{viewItem.companyName}</Field>
                <Field label="Company Website">{link(viewItem.companyWeb)}</Field>
                <Field label="Company Email">{viewItem.companyEmail && link(`mailto:${viewItem.companyEmail}`, viewItem.companyEmail)}</Field>
                <Field label="GST Number">{viewItem.companyGST}</Field>
              </Section>

              <Section icon="solar:map-point-bold-duotone" title="Service Location">
                <Field label="Company Address" full>
                  {viewItem.companyAddress}
                </Field>
                <Field label="Country">{viewItem.country}</Field>
                <Field label="State">{viewItem.state}</Field>
                <Field label="City">{viewItem.city}</Field>
                <Field label="Pincode">{viewItem.pincode}</Field>
                <Field label="Landmark" full>
                  {viewItem.landmark}
                </Field>
              </Section>

              <Section icon="solar:paperclip-bold-duotone" title="Documents & Note">
                <Field label={`Documents (${(viewItem.documents ?? []).length})`} full>
                  {(viewItem.documents ?? []).length > 0 && (
                    <ul className="list-unstyled mb-0 d-flex flex-column gap-2">
                      {viewItem.documents.map((url, i) => (
                        <li key={url}>
                          <a href={url} target="_blank" rel="noopener noreferrer" className="d-inline-flex align-items-center gap-2 fw-semibold">
                            <IconifyIcon icon="solar:file-text-bold-duotone" className="fs-18" />
                            {fileName(url) || `Document ${i + 1}`}
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </Field>
                <Field label="Note" full>
                  {viewItem.note}
                </Field>
              </Section>
            </Modal.Body>

            <Modal.Footer className="border-top">
              <button
                type="button"
                className="btn btn-soft-danger fw-semibold d-flex align-items-center gap-1"
                disabled={isDeleting}
                onClick={() => handleDelete(viewItem._id)}>
                <IconifyIcon icon="solar:trash-bin-minimalistic-2-bold" />
                Delete
              </button>
              <button type="button" className="btn btn-primary fw-semibold" onClick={() => setViewItem(null)}>
                Close
              </button>
            </Modal.Footer>
          </>
        )}
      </Modal>
    </>
  )
}

export default ServiceEnquires
