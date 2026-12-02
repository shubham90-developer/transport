import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import type { RootState } from '@/store'

export type BlogStatus = 'active' | 'inactive'

export interface IBlog {
  _id: string
  title: string
  subtitle: string
  badge: string
  img: string
  shortDesc: string
  desc: string
  quote: string
  responsibility: string
  category: string
  status: BlogStatus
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

const TAG = 'Blog' as const
const LIST_TAG = { type: TAG, id: 'LIST' } as const

const unwrap = <T>(response: IApiResponse<T>) => response.data

export const blogApi = createApi({
  reducerPath: 'blogApi',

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
    getBlogs: builder.query<IBlog[], void>({
      query: () => '/blog', // adjust to your backend route
      transformResponse: (res: IApiResponse<IBlog[]>) => res.data ?? [],
      providesTags: (result) => [LIST_TAG, ...(result ?? []).map(({ _id }) => ({ type: TAG, id: _id }))],
    }),

    createBlog: builder.mutation<IBlog, FormData>({
      query: (body) => ({ url: '/blog', method: 'POST', body }),
      transformResponse: unwrap<IBlog>,
      invalidatesTags: [LIST_TAG],
    }),

    updateBlog: builder.mutation<IBlog, { id: string; data: FormData }>({
      query: ({ id, data }) => ({ url: `/blog/${id}`, method: 'PUT', body: data }),
      transformResponse: unwrap<IBlog>,
      invalidatesTags: (_res, _err, { id }) => [{ type: TAG, id }, LIST_TAG],
    }),

    deleteBlog: builder.mutation<IBlog, string>({
      query: (id) => ({ url: `/blog/${id}`, method: 'DELETE' }),
      transformResponse: unwrap<IBlog>,
      invalidatesTags: (_res, _err, id) => [{ type: TAG, id }, LIST_TAG],
    }),
  }),
})

export const { useGetBlogsQuery, useCreateBlogMutation, useUpdateBlogMutation, useDeleteBlogMutation } = blogApi
