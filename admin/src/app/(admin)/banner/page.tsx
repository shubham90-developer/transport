import React from 'react'
import PageTItle from '@/components/PageTItle'
import { Metadata } from 'next'
import Banner from './components/Banner'

export const metadata: Metadata = { title: 'Banner' }

const BannerPage = () => {
  return (
    <>
      <PageTItle title="Banner" />
      <Banner />
    </>
  )
}

export default BannerPage
