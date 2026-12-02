import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import type { RootState } from '@/store'

export interface IHighlight {
  title: string
}

export interface IOverviewValues {
  title: string
  shortDesc: string
}

export interface ICoreValues {
  icon: string
  title: string
  shortDesc: string
}

export interface IAboutUs {
  _id: string
  title: string
  subTitle: string
  shortDesc: string
  img: string
  imgOverTitle: string
  values: IHighlight[]

  overviewTitle: string
  overviewSubTitle: string
  overviewShortDesc: string
  overviewDesc: string
  overviewValues: IOverviewValues[]

  corrvalueTitle: string
  corrvalueSubTitle: string
  corrvalue: ICoreValues[]

  isDeleted: boolean
  createdAt: string
  updatedAt: string
}

interface IApiResponse<T> {
  success: boolean
  statusCode: number
  message: string
  data: T
}

const TAG = 'AboutUs' as const
const LIST_TAG = { type: TAG, id: 'LIST' } as const

const unwrap = <T>(response: IApiResponse<T>) => response.data

export const aboutUsApi = createApi({
  reducerPath: 'aboutUsApi',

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
    getAboutUs: builder.query<IAboutUs[], void>({
      query: () => 'about-us',
      transformResponse: (res: IApiResponse<IAboutUs | IAboutUs[]>) => (Array.isArray(res.data) ? res.data : res.data ? [res.data] : []),
      providesTags: (result) => [LIST_TAG, ...(result ?? []).map(({ _id }) => ({ type: TAG, id: _id }))],
    }),

    getAboutUsById: builder.query<IAboutUs, string>({
      query: (id) => `about-us/${id}`,
      transformResponse: unwrap<IAboutUs>,
      providesTags: (_res, _err, id) => [{ type: TAG, id }],
    }),

    createAboutUs: builder.mutation<IAboutUs, FormData>({
      query: (body) => ({ url: 'about-us', method: 'POST', body }),
      transformResponse: unwrap<IAboutUs>,
      invalidatesTags: [LIST_TAG],
    }),

    updateAboutUs: builder.mutation<IAboutUs, { id: string; data: FormData }>({
      query: ({ id, data }) => ({ url: `about-us/${id}`, method: 'PUT', body: data }),
      transformResponse: unwrap<IAboutUs>,
      invalidatesTags: (_res, _err, { id }) => [{ type: TAG, id }, LIST_TAG],
    }),

    deleteAboutUs: builder.mutation<void, string>({
      query: (id) => ({ url: `about-us/${id}`, method: 'DELETE' }),
      invalidatesTags: (_res, _err, id) => [{ type: TAG, id }, LIST_TAG],
    }),
  }),
})

export const { useGetAboutUsQuery, useGetAboutUsByIdQuery, useCreateAboutUsMutation, useUpdateAboutUsMutation, useDeleteAboutUsMutation } = aboutUsApi
