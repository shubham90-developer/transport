import React from 'react'
import PageTItle from '@/components/PageTItle'
import { Metadata } from 'next'
import Services from './components/IndustriesWeServe'
import IndustriesWeServe from './components/IndustriesWeServe'

export const metadata: Metadata = { title: 'Industries We Serve' }

const IndustriesWeServePage = () => {
  return (
    <>
      <PageTItle title="Industries We Serve" />
      <IndustriesWeServe />
    </>
  )
}

export default IndustriesWeServePage
