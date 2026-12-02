import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { RootState } from '@/store'

export type Urgency = 'urgent' | 'not_urgent' | 'just_checking'

// GET populates services with title and icon
export interface IInquiryService {
  _id: string
  title: string
  icon?: string
}

export interface IServiceInquiry {
  _id: string

  services: IInquiryService[]
  requirements: Urgency

  qty: number
  startDate: string
  typeOfWorkforce: 'professional' | 'non-professional'
  gender: 'male' | 'female' | 'any'
  budget: number
  budgetType: 'monthly' | 'yearly'

  fullName: string
  email: string
  mobile: string
  alternateMobile?: string

  companyName: string
  companyWeb?: string
  companyEmail?: string
  companyGST?: string

  companyAddress: string
  country: string
  state: string
  city: string
  pincode: string
  landmark?: string

  documents: string[]
  note?: string

  createdAt: string
  updatedAt: string
}

interface InquiryResponse {
  success: boolean
  statusCode?: number
  message: string
  data: IServiceInquiry | IServiceInquiry[]
}

export const serviceInquiryApi = createApi({
  reducerPath: 'serviceInquiryApi',

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState)?.auth?.token
      if (token) headers.set('authorization', `Bearer ${token}`)
      return headers
    },
  }),

  tagTypes: ['ServiceInquiry'],

  endpoints: (builder) => ({
    getServiceInquiries: builder.query<IServiceInquiry[], void>({
      // change this path to wherever you mounted the inquiry router
      query: () => '/contact',

      transformResponse: (response: InquiryResponse): IServiceInquiry[] =>
        Array.isArray(response.data) ? response.data : response.data ? [response.data] : [],

      providesTags: (result) =>
        result
          ? [...result.map(({ _id }) => ({ type: 'ServiceInquiry' as const, id: _id })), { type: 'ServiceInquiry' as const, id: 'LIST' }]
          : [{ type: 'ServiceInquiry' as const, id: 'LIST' }],
    }),

    getServiceInquiryById: builder.query<IServiceInquiry, string>({
      query: (id) => `/contact/${id}`,
      transformResponse: (response: InquiryResponse) => response.data as IServiceInquiry,
      providesTags: (_r, _e, id) => [{ type: 'ServiceInquiry', id }],
    }),

    deleteServiceInquiry: builder.mutation<IServiceInquiry, string>({
      query: (id) => ({
        url: `/contact/${id}`,
        method: 'DELETE',
      }),
      transformResponse: (response: InquiryResponse) => response.data as IServiceInquiry,
      invalidatesTags: (_r, _e, id) => [
        { type: 'ServiceInquiry', id },
        { type: 'ServiceInquiry', id: 'LIST' },
      ],
    }),
  }),
})

export const { useGetServiceInquiriesQuery, useGetServiceInquiryByIdQuery, useDeleteServiceInquiryMutation } = serviceInquiryApi
