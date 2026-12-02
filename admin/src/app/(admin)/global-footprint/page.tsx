import React from 'react'
import PageTItle from '@/components/PageTItle'
import { Metadata } from 'next'
import GlobalFootprint from './components/GlobalFootprint'

export const metadata: Metadata = { title: 'Global Footprint' }

const GlobalFootprintPage = () => {
  return (
    <>
      <PageTItle title="Global Footprint" />
      <GlobalFootprint />
    </>
  )
}

export default GlobalFootprintPage
