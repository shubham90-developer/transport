import React from 'react'
import PageTItle from '@/components/PageTItle'
import { Metadata } from 'next'
import Clients from './components/Clients'

export const metadata: Metadata = { title: 'Clients' }

const ClientsPage = () => {
  return (
    <>
      <PageTItle title="Clients" />
      <Clients />
    </>
  )
}

export default ClientsPage
