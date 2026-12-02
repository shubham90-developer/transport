import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { RootState } from '@/store'

export interface ITestimonial {
  _id: string
  clientName: string
  designation: string
  desc: string
  rating: string
  img: string
  createdAt?: string
  updatedAt?: string
}

interface TestimonialResponse<T> {
  success: boolean
  statusCode: number
  message: string
  data: T
}

export const testimonialsApi = createApi({
  reducerPath: 'testimonialsApi',

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,

    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState)?.auth?.token

      if (token) {
        headers.set('authorization', `Bearer ${token}`)
      }

      return headers
    },
  }),

  tagTypes: ['Testimonial'],

  endpoints: (builder) => ({
    // list (client-side search + pagination in Testimonials.tsx, so no params)
    getTestimonials: builder.query<ITestimonial[], void>({
      query: () => ({
        url: '/testimonials',
        method: 'GET',
      }),

      transformResponse: (response: TestimonialResponse<ITestimonial[]>) => response.data ?? [],

      providesTags: (result) =>
        result
          ? [...result.map(({ _id }) => ({ type: 'Testimonial' as const, id: _id })), { type: 'Testimonial' as const, id: 'LIST' }]
          : [{ type: 'Testimonial' as const, id: 'LIST' }],
    }),

    // single
    getTestimonialById: builder.query<ITestimonial, string>({
      query: (id) => `/testimonials/${id}`,
      transformResponse: (response: TestimonialResponse<ITestimonial>) => response.data,
      providesTags: (_result, _error, id) => [{ type: 'Testimonial', id }],
    }),

    // create (multipart/form-data: clientName, designation, desc, rating, img file)
    createTestimonial: builder.mutation<ITestimonial, FormData>({
      query: (body) => ({
        url: '/testimonials',
        method: 'POST',
        body,
      }),
      transformResponse: (response: TestimonialResponse<ITestimonial>) => response.data,
      invalidatesTags: [{ type: 'Testimonial', id: 'LIST' }],
    }),

    // update (EditTestimonials calls updateTestimonial({ id, data }))
    updateTestimonial: builder.mutation<ITestimonial, { id: string; data: FormData }>({
      query: ({ id, data }) => ({
        url: `/testimonials/${id}`,
        method: 'PUT',
        body: data,
      }),
      transformResponse: (response: TestimonialResponse<ITestimonial>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Testimonial', id },
        { type: 'Testimonial', id: 'LIST' },
      ],
    }),

    // delete (single; bulk delete in Testimonials.tsx runs this in parallel)
    deleteTestimonial: builder.mutation<ITestimonial, string>({
      query: (id) => ({
        url: `/testimonials/${id}`,
        method: 'DELETE',
      }),
      transformResponse: (response: TestimonialResponse<ITestimonial>) => response.data,
      invalidatesTags: (_result, _error, id) => [
        { type: 'Testimonial', id },
        { type: 'Testimonial', id: 'LIST' },
      ],
    }),
  }),
})

export const {
  useGetTestimonialsQuery,
  useGetTestimonialByIdQuery,
  useCreateTestimonialMutation,
  useUpdateTestimonialMutation,
  useDeleteTestimonialMutation,
} = testimonialsApi
