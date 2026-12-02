import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import type { RootState } from '@/store'

export type CareerStatus = 'active' | 'inactive'

export interface ICareer {
  _id: string
  jobTitle: string
  location: string
  shortDesc: string
  img: string
  jobPostedDate: string
  jobType: string
  role: string
  responsibility: string
  category: string
  status: CareerStatus
  isDeleted: boolean
  createdAt: string
  updatedAt: string
}

interface IApiResponse<T> {
  success: boolean
  statusCode?: number
  message: string
  data: T
}

const TAG = 'Career' as const
const LIST_TAG = { type: TAG, id: 'LIST' } as const

const unwrap = <T>(response: IApiResponse<T>) => response.data

export const careerApi = createApi({
  reducerPath: 'careerApi',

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
    getCareers: builder.query<ICareer[], void>({
      query: () => '/career', // adjust to your backend route
      transformResponse: (res: IApiResponse<ICareer[]>) => res.data ?? [],
      providesTags: (result) => [LIST_TAG, ...(result ?? []).map(({ _id }) => ({ type: TAG, id: _id }))],
    }),

    createCareer: builder.mutation<ICareer, FormData>({
      query: (body) => ({ url: '/career', method: 'POST', body }),
      transformResponse: unwrap<ICareer>,
      invalidatesTags: [LIST_TAG],
    }),

    updateCareer: builder.mutation<ICareer, { id: string; data: FormData }>({
      query: ({ id, data }) => ({ url: `/career/${id}`, method: 'PUT', body: data }),
      transformResponse: unwrap<ICareer>,
      invalidatesTags: (_res, _err, { id }) => [{ type: TAG, id }, LIST_TAG],
    }),

    deleteCareer: builder.mutation<ICareer, string>({
      query: (id) => ({ url: `/career/${id}`, method: 'DELETE' }),
      transformResponse: unwrap<ICareer>,
      invalidatesTags: (_res, _err, id) => [{ type: TAG, id }, LIST_TAG],
    }),
  }),
})

export const { useGetCareersQuery, useCreateCareerMutation, useUpdateCareerMutation, useDeleteCareerMutation } = careerApi
