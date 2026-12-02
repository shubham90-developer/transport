import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { RootState } from '@/store'

export interface IBanner {
  _id: string
  title: string
  subtitle: string
  quoteTitle: string
  img: string
  isDeleted: boolean
  createdAt: string
  updatedAt: string
}

interface BannerResponse<T> {
  success: boolean
  statusCode?: number
  message: string
  data: T
}

export const bannerApi = createApi({
  reducerPath: 'bannerApi',

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState)?.auth?.token
      if (token) headers.set('authorization', `Bearer ${token}`)
      return headers
    },
  }),

  tagTypes: ['Banner'],

  endpoints: (builder) => ({
    getBanner: builder.query<IBanner[], void>({
      query: () => '/banner', // adjust to your backend route
      transformResponse: (res: BannerResponse<IBanner | IBanner[]>): IBanner[] => (Array.isArray(res.data) ? res.data : res.data ? [res.data] : []),
      providesTags: (result) => [...(result ?? []).map(({ _id }) => ({ type: 'Banner' as const, id: _id })), { type: 'Banner' as const, id: 'LIST' }],
    }),

    createBanner: builder.mutation<IBanner, FormData>({
      query: (body) => ({ url: '/banner', method: 'POST', body }),
      transformResponse: (res: BannerResponse<IBanner>) => res.data,
      invalidatesTags: [{ type: 'Banner', id: 'LIST' }],
    }),

    updateBanner: builder.mutation<IBanner, { id: string; data: FormData }>({
      query: ({ id, data }) => ({ url: `/banner/${id}`, method: 'PUT', body: data }),
      transformResponse: (res: BannerResponse<IBanner>) => res.data,
      invalidatesTags: (_r, _e, { id }) => [
        { type: 'Banner', id },
        { type: 'Banner', id: 'LIST' },
      ],
    }),

    deleteBanner: builder.mutation<IBanner, string>({
      query: (id) => ({ url: `/banner/${id}`, method: 'DELETE' }),
      transformResponse: (res: BannerResponse<IBanner>) => res.data,
      invalidatesTags: (_r, _e, id) => [
        { type: 'Banner', id },
        { type: 'Banner', id: 'LIST' },
      ],
    }),
  }),
})

export const { useGetBannerQuery, useCreateBannerMutation, useUpdateBannerMutation, useDeleteBannerMutation } = bannerApi
