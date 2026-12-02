import React from 'react'
import PageTItle from '@/components/PageTItle'
import { Metadata } from 'next'
import OurTeam from './components/OurTeam'

export const metadata: Metadata = { title: 'Our  Team' }

const OurTeamPage = () => {
  return (
    <>
      <PageTItle title="IOur  Team" />
      <OurTeam />
    </>
  )
}

export default OurTeamPage
