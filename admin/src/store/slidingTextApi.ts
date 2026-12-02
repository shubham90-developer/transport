import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import type { RootState } from '@/store'

export interface ISlidingText {
  _id: string
  title: string
  createdAt: string
  updatedAt: string
}

export type SlidingTextPayload = Pick<ISlidingText, 'title'>

interface IApiResponse<T> {
  success: boolean
  statusCode?: number
  message: string
  data: T
}

const TAG = 'SlidingText' as const
const LIST_TAG = { type: TAG, id: 'LIST' } as const

const unwrap = <T>(response: IApiResponse<T>) => response.data

export const slidingTextApi = createApi({
  reducerPath: 'slidingTextApi',

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth?.token
      if (token) headers.set('authorization', `Bearer ${token}`)
      return headers
    },
  }),

  tagTypes: [TAG],

  endpoints: (builder) => ({
    getSlidingText: builder.query<ISlidingText[], void>({
      query: () => '/sliding-text', // adjust to your backend route
      transformResponse: (res: IApiResponse<ISlidingText[]>) => res.data ?? [],
      providesTags: (result) => [LIST_TAG, ...(result ?? []).map(({ _id }) => ({ type: TAG, id: _id }))],
    }),

    createSlidingText: builder.mutation<ISlidingText, SlidingTextPayload>({
      query: (body) => ({ url: '/sliding-text', method: 'POST', body }),
      transformResponse: unwrap<ISlidingText>,
      invalidatesTags: [LIST_TAG],
    }),

    updateSlidingText: builder.mutation<ISlidingText, { id: string; data: SlidingTextPayload }>({
      query: ({ id, data }) => ({ url: `/sliding-text/${id}`, method: 'PUT', body: data }),
      transformResponse: unwrap<ISlidingText>,
      invalidatesTags: (_res, _err, { id }) => [{ type: TAG, id }, LIST_TAG],
    }),

    deleteSlidingText: builder.mutation<ISlidingText, string>({
      query: (id) => ({ url: `/sliding-text/${id}`, method: 'DELETE' }),
      transformResponse: unwrap<ISlidingText>,
      invalidatesTags: (_res, _err, id) => [{ type: TAG, id }, LIST_TAG],
    }),
  }),
})

export const { useGetSlidingTextQuery, useCreateSlidingTextMutation, useUpdateSlidingTextMutation, useDeleteSlidingTextMutation } = slidingTextApi
