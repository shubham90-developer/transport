import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { RootState } from '@/store'

export type GalleryStatus = 'active' | 'inactive'

export interface IGallery {
  _id: string
  img?: string
  video?: string
  status: GalleryStatus
  createdAt: string
  updatedAt: string
}

interface GalleryResponse<T> {
  success: boolean
  statusCode: number
  message: string
  data: T
}

export const galleryApi = createApi({
  reducerPath: 'galleryApi',

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,

    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState)?.auth?.token
      if (token) headers.set('authorization', `Bearer ${token}`)
      // Do NOT set Content-Type: the browser must set multipart/form-data with the boundary.
      return headers
    },
  }),

  tagTypes: ['Gallery'],

  endpoints: (builder) => ({
    getGallery: builder.query<IGallery[], { status?: GalleryStatus } | void>({
      query: (args) => ({
        url: '/gallery',
        method: 'GET',
        params: args?.status ? { status: args.status } : undefined,
      }),
      transformResponse: (response: GalleryResponse<IGallery[]>) => response.data ?? [],
      providesTags: (result) => [
        ...(result ?? []).map(({ _id }) => ({ type: 'Gallery' as const, id: _id })),
        { type: 'Gallery' as const, id: 'LIST' },
      ],
    }),

    getGalleryById: builder.query<IGallery, string>({
      query: (id) => `/gallery/${id}`,
      transformResponse: (response: GalleryResponse<IGallery>) => response.data,
      providesTags: (_r, _e, id) => [{ type: 'Gallery', id }],
    }),

    // FormData fields: img (file), video (file), status
    createGallery: builder.mutation<IGallery, FormData>({
      query: (formData) => ({ url: '/gallery', method: 'POST', body: formData }),
      transformResponse: (response: GalleryResponse<IGallery>) => response.data,
      invalidatesTags: [{ type: 'Gallery', id: 'LIST' }],
    }),

    updateGallery: builder.mutation<IGallery, { id: string; data: FormData }>({
      query: ({ id, data }) => ({ url: `/gallery/${id}`, method: 'PUT', body: data }),
      transformResponse: (response: GalleryResponse<IGallery>) => response.data,
      invalidatesTags: (_r, _e, { id }) => [
        { type: 'Gallery', id },
        { type: 'Gallery', id: 'LIST' },
      ],
    }),

    deleteGallery: builder.mutation<IGallery, string>({
      query: (id) => ({ url: `/gallery/${id}`, method: 'DELETE' }),
      transformResponse: (response: GalleryResponse<IGallery>) => response.data,
      invalidatesTags: (_r, _e, id) => [
        { type: 'Gallery', id },
        { type: 'Gallery', id: 'LIST' },
      ],
    }),
  }),
})

export const { useGetGalleryQuery, useGetGalleryByIdQuery, useCreateGalleryMutation, useUpdateGalleryMutation, useDeleteGalleryMutation } = galleryApi
