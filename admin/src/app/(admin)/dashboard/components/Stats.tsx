'use client'

import IconifyIcon from '@/components/wrappers/IconifyIcon'
import { Card, CardBody, Col, Row } from 'react-bootstrap'
import { stateData } from '../data'
import { StatType } from '../types'
import { useGetServiceInquiriesQuery } from '@/store/serviceInquiryApi'
import { useGetContactQuery } from '@/store/contactApi'
import { useGetTeamQuery } from '@/store/ourTeamApi'
import { useGetServicesQuery } from '@/store/servicesApi'
import { useGetClientsQuery } from '@/store/clientsApi'
import { useGetCareersQuery } from '@/store/careerApi'

const StatsCard = ({ amount, icon, name, bg }: StatType) => (
  <Col md={4}>
    <Card className="overflow-hidden border" style={{ backgroundColor: bg }}>
      <CardBody>
        <Row className="align-items-center">
          <Col xs={5}>
            <div className="avatar-md bg-white bg-opacity-75 rounded flex-centered">
              <IconifyIcon icon={icon} className="fs-24" />
            </div>
          </Col>
          <Col xs={7} className="text-end">
            <p className="text-dark mb-1 text-truncate">{name}</p>
            <h4 className="text-dark mt-1 mb-0">{amount}</h4>
          </Col>
        </Row>
      </CardBody>
    </Card>
  </Col>
)

// Number -> itself, array -> length, { data | items | ... : [] } -> that array's length
const countOf = (src: any): number => {
  if (typeof src === 'number') return src
  if (Array.isArray(src)) return src.length
  for (const k of ['data', 'items', 'products', 'enquiries', 'contacts']) {
    if (Array.isArray(src?.[k])) return src[k].length
  }
  return 0
}

const Stats = () => {
  const { data: serviceEnquiries, isLoading: loadingServiceEnquiries } = useGetServiceInquiriesQuery()
  const { data: contacts, isLoading: loadingContacts } = useGetContactQuery()
  const { data: team, isLoading: loadingTeam } = useGetTeamQuery()
  const { data: services, isLoading: loadingServices } = useGetServicesQuery()
  const { data: clients, isLoading: loadingClients } = useGetClientsQuery()
  const { data: jobs, isLoading: loadingJobs } = useGetCareersQuery()

  // keys must match the `name` values in stateData (data.ts)
  const live: Record<string, { loading: boolean; value: number }> = {
    'Total Service Enquiries': { loading: loadingServiceEnquiries, value: countOf(serviceEnquiries) },
    'Total Contact Enquiries': { loading: loadingContacts, value: countOf(contacts) },
    'Total Team': { loading: loadingTeam, value: countOf(team) },
    'Total Services': { loading: loadingServices, value: countOf(services) },
    'Total Clients': { loading: loadingClients, value: countOf(clients) },
    'Total Jobs': { loading: loadingJobs, value: countOf(jobs) },
  }

  const cards = stateData.map((item) => {
    const entry = live[item.name]
    return { ...item, amount: entry ? (entry.loading ? '...' : entry.value.toLocaleString()) : item.amount }
  })

  return (
    <Col xxl={12}>
      <Row>
        <Col xs={12}>
          <div className="alert alert-primary text-truncate mb-3" role="alert">
            👋 Welcome to the Dashboard
          </div>
        </Col>
        {cards.map((item, idx) => (
          <StatsCard key={idx} {...item} />
        ))}
      </Row>
    </Col>
  )
}

export default Stats
