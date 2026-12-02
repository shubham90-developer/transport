import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { RootState } from '@/store'

export type ClientStatus = 'active' | 'inactive'

export interface IClients {
  _id: string
  logo: string
  status: ClientStatus
  createdAt: string
  updatedAt: string
}

interface ClientsResponse<T> {
  success: boolean
  statusCode?: number
  message: string
  data: T
}

export const clientsApi = createApi({
  reducerPath: 'clientsApi',

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState)?.auth?.token
      if (token) headers.set('authorization', `Bearer ${token}`)
      return headers
    },
  }),

  tagTypes: ['Clients'],

  endpoints: (builder) => ({
    getClients: builder.query<IClients[], void>({
      query: () => '/our-clients', // adjust to your backend route
      transformResponse: (res: ClientsResponse<IClients[]>) => res.data ?? [],
      providesTags: (result) => [
        ...(result ?? []).map(({ _id }) => ({ type: 'Clients' as const, id: _id })),
        { type: 'Clients' as const, id: 'LIST' },
      ],
    }),

    createClient: builder.mutation<IClients, FormData>({
      query: (body) => ({ url: '/our-clients', method: 'POST', body }),
      transformResponse: (res: ClientsResponse<IClients>) => res.data,
      invalidatesTags: [{ type: 'Clients', id: 'LIST' }],
    }),

    updateClient: builder.mutation<IClients, { id: string; data: FormData }>({
      query: ({ id, data }) => ({ url: `/our-clients/${id}`, method: 'PUT', body: data }),
      transformResponse: (res: ClientsResponse<IClients>) => res.data,
      invalidatesTags: (_r, _e, { id }) => [
        { type: 'Clients', id },
        { type: 'Clients', id: 'LIST' },
      ],
    }),

    deleteClient: builder.mutation<IClients, string>({
      query: (id) => ({ url: `/our-clients/${id}`, method: 'DELETE' }),
      transformResponse: (res: ClientsResponse<IClients>) => res.data,
      invalidatesTags: (_r, _e, id) => [
        { type: 'Clients', id },
        { type: 'Clients', id: 'LIST' },
      ],
    }),
  }),
})

export const { useGetClientsQuery, useCreateClientMutation, useUpdateClientMutation, useDeleteClientMutation } = clientsApi
