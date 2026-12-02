import React from 'react'
import PageTItle from '@/components/PageTItle'
import { Metadata } from 'next'
import ServiceEnquires from './components/ServiceEnquires'

export const metadata: Metadata = { title: 'Service Enquires' }

const ServiceEnquiresPage = () => {
  return (
    <>
      <PageTItle title="Service Enquires" />
      <ServiceEnquires />
    </>
  )
}

export default ServiceEnquiresPage
