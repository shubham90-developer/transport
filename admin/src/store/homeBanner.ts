import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { RootState } from '@/store'

export interface IBannerTitle {
  line1: string
  highlight: string
  line2: string
}

export interface IBannerStat {
  value: string
  label: string
}

export type HomeBannerStatus = 'active' | 'inactive'

export interface IHomeBanner {
  _id: string
  eyebrow: string
  title: IBannerTitle
  subTitle: string
  highlight: string
  shortDesc: string
  cta: string
  ctaNote?: string
  stats: IBannerStat[]
  bgImage?: string
  bgVideo?: string
  order: number
  status: HomeBannerStatus
  createdAt: string
  updatedAt: string
}

interface HomeBannerResponse<T> {
  success: boolean
  statusCode: number
  message: string
  data: T
}

export const homeBannerApi = createApi({
  reducerPath: 'homeBannerApi',

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,

    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState)?.auth?.token
      if (token) headers.set('authorization', `Bearer ${token}`)
      // Do NOT set Content-Type: the browser must set multipart/form-data with the boundary.
      return headers
    },
  }),

  tagTypes: ['HomeBanner'],

  endpoints: (builder) => ({
    getHomeBanner: builder.query<IHomeBanner[], { status?: HomeBannerStatus } | void>({
      query: (args) => ({
        url: '/home-banner',
        method: 'GET',
        params: args?.status ? { status: args.status } : undefined,
      }),
      transformResponse: (response: HomeBannerResponse<IHomeBanner[]>) => response.data ?? [],
      providesTags: (result) => [
        ...(result ?? []).map(({ _id }) => ({ type: 'HomeBanner' as const, id: _id })),
        { type: 'HomeBanner' as const, id: 'LIST' },
      ],
    }),

    getHomeBannerById: builder.query<IHomeBanner, string>({
      query: (id) => `/home-banner/${id}`,
      transformResponse: (response: HomeBannerResponse<IHomeBanner>) => response.data,
      providesTags: (_r, _e, id) => [{ type: 'HomeBanner', id }],
    }),

    createHomeBanner: builder.mutation<IHomeBanner, FormData>({
      query: (formData) => ({ url: '/home-banner', method: 'POST', body: formData }),
      transformResponse: (response: HomeBannerResponse<IHomeBanner>) => response.data,
      invalidatesTags: [{ type: 'HomeBanner', id: 'LIST' }],
    }),

    updateHomeBanner: builder.mutation<IHomeBanner, { id: string; data: FormData }>({
      query: ({ id, data }) => ({ url: `/home-banner/${id}`, method: 'PUT', body: data }),
      transformResponse: (response: HomeBannerResponse<IHomeBanner>) => response.data,
      invalidatesTags: (_r, _e, { id }) => [
        { type: 'HomeBanner', id },
        { type: 'HomeBanner', id: 'LIST' },
      ],
    }),

    deleteHomeBanner: builder.mutation<IHomeBanner, string>({
      query: (id) => ({ url: `/home-banner/${id}`, method: 'DELETE' }),
      transformResponse: (response: HomeBannerResponse<IHomeBanner>) => response.data,
      invalidatesTags: (_r, _e, id) => [
        { type: 'HomeBanner', id },
        { type: 'HomeBanner', id: 'LIST' },
      ],
    }),
  }),
})

export const {
  useGetHomeBannerQuery,
  useGetHomeBannerByIdQuery,
  useCreateHomeBannerMutation,
  useUpdateHomeBannerMutation,
  useDeleteHomeBannerMutation,
} = homeBannerApi
