import React from 'react'
import PageTItle from '@/components/PageTItle'
import { Metadata } from 'next'
import AboutUs from './components/SeoPages'
import SeoPages from './components/SeoPages'

export const metadata: Metadata = { title: 'Seo  Pages' }

const SeoPagesPage = () => {
  return (
    <>
      <PageTItle title="Seo  Pages" />
      <SeoPages />
    </>
  )
}

export default SeoPagesPage
