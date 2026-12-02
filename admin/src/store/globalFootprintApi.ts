import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import type { RootState } from '@/store'

export interface IGlobalFootprint {
  _id: string
  title: string
  subtitle: string
  shortdesc: string
  img: string
  country: string
  location: string
  headquarters: string
  ofcDesc: string
  createdAt: string
  updatedAt: string
}

interface IApiResponse<T> {
  success: boolean
  statusCode?: number
  message: string
  data: T
}

const TAG = 'GlobalFootprint' as const
const LIST_TAG = { type: TAG, id: 'LIST' } as const

const unwrap = <T>(response: IApiResponse<T>) => response.data

export const globalFootprintApi = createApi({
  reducerPath: 'globalFootprintApi',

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
    getGlobalFootprint: builder.query<IGlobalFootprint[], void>({
      query: () => '/global-footprint', // adjust to your backend route
      transformResponse: (res: IApiResponse<IGlobalFootprint | IGlobalFootprint[]>): IGlobalFootprint[] =>
        Array.isArray(res.data) ? res.data : res.data ? [res.data] : [],
      providesTags: (result) => [LIST_TAG, ...(result ?? []).map(({ _id }) => ({ type: TAG, id: _id }))],
    }),

    createGlobalFootprint: builder.mutation<IGlobalFootprint, FormData>({
      query: (body) => ({ url: '/global-footprint', method: 'POST', body }),
      transformResponse: unwrap<IGlobalFootprint>,
      invalidatesTags: [LIST_TAG],
    }),

    updateGlobalFootprint: builder.mutation<IGlobalFootprint, { id: string; data: FormData }>({
      query: ({ id, data }) => ({ url: `/global-footprint/${id}`, method: 'PUT', body: data }),
      transformResponse: unwrap<IGlobalFootprint>,
      invalidatesTags: (_res, _err, { id }) => [{ type: TAG, id }, LIST_TAG],
    }),

    deleteGlobalFootprint: builder.mutation<IGlobalFootprint, string>({
      query: (id) => ({ url: `/global-footprint/${id}`, method: 'DELETE' }),
      transformResponse: unwrap<IGlobalFootprint>,
      invalidatesTags: (_res, _err, id) => [{ type: TAG, id }, LIST_TAG],
    }),
  }),
})

export const { useGetGlobalFootprintQuery, useCreateGlobalFootprintMutation, useUpdateGlobalFootprintMutation, useDeleteGlobalFootprintMutation } =
  globalFootprintApi
