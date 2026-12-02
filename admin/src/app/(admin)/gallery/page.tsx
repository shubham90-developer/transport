import React from 'react'
import PageTItle from '@/components/PageTItle'
import { Metadata } from 'next'
import Gallery from './components/Gallery'

export const metadata: Metadata = { title: 'Gallery' }

const GalleryPage = () => {
  return (
    <>
      <PageTItle title="Gallery" />
      <Gallery />
    </>
  )
}

export default GalleryPage
