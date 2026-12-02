import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { RootState } from '@/store'

/* ----------------------------- Types ----------------------------- */

// matches the backend ICounter (mongoose) interface
export interface ICounter {
  _id: string
  title: string
  subtitle: string
  HappyClients: string
  Cities: string
  ClientSatisfaction: string
  isDeleted: boolean
  createdAt: string // Date is serialised to an ISO string over JSON
  updatedAt: string
}

// what we send on create / update
export type CounterPayload = Pick<ICounter, 'title' | 'subtitle' | 'HappyClients' | 'Cities' | 'ClientSatisfaction'>

// the three counter values (handy for mapping in the UI)
export const COUNTER_FIELDS = ['HappyClients', 'Cities', 'ClientSatisfaction'] as const

export type CounterField = (typeof COUNTER_FIELDS)[number]

interface CounterResponse<T> {
  success: boolean
  statusCode: number
  message: string
  data: T
}

/* ----------------------------- API ----------------------------- */

export const counterApi = createApi({
  reducerPath: 'counterApi',

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,

    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState)?.auth?.token
      if (token) headers.set('authorization', `Bearer ${token}`)
      return headers
    },
  }),

  tagTypes: ['Counter'],

  endpoints: (builder) => ({
    getCounter: builder.query<ICounter[], void>({
      query: () => ({ url: '/counter', method: 'GET' }),

      // API may return one object, an array, or null; hide soft-deleted items
      transformResponse: (response: CounterResponse<ICounter | ICounter[] | null>): ICounter[] => {
        if (!response?.data) return []
        const list = Array.isArray(response.data) ? response.data : [response.data]
        return list.filter((c) => !c.isDeleted)
      },

      providesTags: (result) => [
        ...(result ?? []).map(({ _id }) => ({
          type: 'Counter' as const,
          id: _id,
        })),
        { type: 'Counter' as const, id: 'LIST' },
      ],
    }),

    getCounterById: builder.query<ICounter, string>({
      query: (id) => `/counter/${id}`,
      transformResponse: (response: CounterResponse<ICounter>) => response.data,
      providesTags: (_result, _error, id) => [{ type: 'Counter', id }],
    }),

    createCounter: builder.mutation<ICounter, CounterPayload>({
      query: (body) => ({ url: '/counter', method: 'POST', body }),
      transformResponse: (response: CounterResponse<ICounter>) => response.data,
      invalidatesTags: [{ type: 'Counter', id: 'LIST' }],
    }),

    updateCounter: builder.mutation<ICounter, { id: string; data: Partial<CounterPayload> }>({
      query: ({ id, data }) => ({
        url: `/counter/${id}`,
        method: 'PUT',
        body: data,
      }),
      transformResponse: (response: CounterResponse<ICounter>) => response.data,
      invalidatesTags: (_result, _error, { id }) => [
        { type: 'Counter', id },
        { type: 'Counter', id: 'LIST' },
      ],
    }),

    deleteCounter: builder.mutation<ICounter, string>({
      query: (id) => ({ url: `/counter/${id}`, method: 'DELETE' }),
      transformResponse: (response: CounterResponse<ICounter>) => response.data,
      invalidatesTags: (_result, _error, id) => [
        { type: 'Counter', id },
        { type: 'Counter', id: 'LIST' },
      ],
    }),
  }),
})

export const { useGetCounterQuery, useGetCounterByIdQuery, useCreateCounterMutation, useUpdateCounterMutation, useDeleteCounterMutation } = counterApi
