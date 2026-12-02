import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { RootState } from '@/store'

export interface IKeyPoint {
  icon: string
  title: string
  subtitle: string
}
export interface IWhatsInclude {
  img: string
  title: string
  subtitle: string
}
export interface IPlace {
  title: string
}
export interface IHowItWork {
  icon: string
  title: string
  subtitle: string
}

export interface IService {
  _id: string
  icon: string
  title: string
  subtitle: string
  shortdesc: string
  desc: string
  vectorImg: string
  img: string
  keyPoints: IKeyPoint[]
  whatsInclude: IWhatsInclude[]
  placeTitle: string
  placeSubTitle: string
  places: IPlace[]
  howItWorkTitle: string
  howItWorkSubTitle: string
  howItWorks: IHowItWork[]
  createdAt: string
  updatedAt: string
}

interface ServiceResponse {
  success: boolean
  statusCode?: number
  message: string
  data: IService | IService[]
}

export const servicesApi = createApi({
  reducerPath: 'servicesApi',

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState)?.auth?.token
      if (token) headers.set('authorization', `Bearer ${token}`)
      return headers
    },
  }),

  tagTypes: ['Service'],

  endpoints: (builder) => ({
    getServices: builder.query<IService[], void>({
      // change to wherever you mounted servicesRouter
      query: () => '/services',
      transformResponse: (response: ServiceResponse): IService[] =>
        Array.isArray(response.data) ? response.data : response.data ? [response.data] : [],
      providesTags: (result) =>
        result
          ? [...result.map(({ _id }) => ({ type: 'Service' as const, id: _id })), { type: 'Service' as const, id: 'LIST' }]
          : [{ type: 'Service' as const, id: 'LIST' }],
    }),

    getServiceById: builder.query<IService, string>({
      query: (id) => `/services/${id}`,
      transformResponse: (response: ServiceResponse) => response.data as IService,
      providesTags: (_r, _e, id) => [{ type: 'Service', id }],
    }),

    createService: builder.mutation<IService, FormData>({
      query: (body) => ({ url: '/services', method: 'POST', body }),
      transformResponse: (response: ServiceResponse) => response.data as IService,
      invalidatesTags: [{ type: 'Service', id: 'LIST' }],
    }),

    updateService: builder.mutation<IService, { id: string; data: FormData }>({
      query: ({ id, data }) => ({ url: `/services/${id}`, method: 'PUT', body: data }),
      transformResponse: (response: ServiceResponse) => response.data as IService,
      invalidatesTags: (_r, _e, { id }) => [
        { type: 'Service', id },
        { type: 'Service', id: 'LIST' },
      ],
    }),

    deleteService: builder.mutation<IService, string>({
      query: (id) => ({ url: `/services/${id}`, method: 'DELETE' }),
      transformResponse: (response: ServiceResponse) => response.data as IService,
      invalidatesTags: (_r, _e, id) => [
        { type: 'Service', id },
        { type: 'Service', id: 'LIST' },
      ],
    }),
  }),
})

export const { useGetServicesQuery, useGetServiceByIdQuery, useCreateServiceMutation, useUpdateServiceMutation, useDeleteServiceMutation } =
  servicesApi
