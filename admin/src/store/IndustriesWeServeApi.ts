import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { RootState } from '@/store'

export interface IndustryValue {
  title: string
  subTitle: string
  img: string
}

export interface IIndustriesWeServe {
  _id: string
  title: string
  subtitle: string
  shortdesc: string
  titleDesc: string
  industries: IndustryValue[]
  createdAt: string
  updatedAt: string
}

interface IndustriesResponse {
  success: boolean
  statusCode?: number
  message: string
  data: IIndustriesWeServe | IIndustriesWeServe[]
}

export const industriesWeServeApi = createApi({
  reducerPath: 'industriesWeServeApi',

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState)?.auth?.token
      if (token) headers.set('authorization', `Bearer ${token}`)
      return headers
    },
  }),

  tagTypes: ['IndustriesWeServe'],

  endpoints: (builder) => ({
    getIndustriesWeServe: builder.query<IIndustriesWeServe[], void>({
      query: () => '/industries-we-serve', // adjust to your backend route

      transformResponse: (response: IndustriesResponse): IIndustriesWeServe[] =>
        Array.isArray(response.data) ? response.data : response.data ? [response.data] : [],

      providesTags: (result) => [
        ...(result ?? []).map(({ _id }) => ({ type: 'IndustriesWeServe' as const, id: _id })),
        { type: 'IndustriesWeServe' as const, id: 'LIST' },
      ],
    }),

    createIndustriesWeServe: builder.mutation<IIndustriesWeServe, FormData>({
      query: (body) => ({ url: '/industries-we-serve', method: 'POST', body }),
      transformResponse: (response: IndustriesResponse) => response.data as IIndustriesWeServe,
      invalidatesTags: [{ type: 'IndustriesWeServe', id: 'LIST' }],
    }),

    updateIndustriesWeServe: builder.mutation<IIndustriesWeServe, { id: string; data: FormData }>({
      query: ({ id, data }) => ({ url: `/industries-we-serve/${id}`, method: 'PUT', body: data }),
      transformResponse: (response: IndustriesResponse) => response.data as IIndustriesWeServe,
      invalidatesTags: (_r, _e, { id }) => [
        { type: 'IndustriesWeServe', id },
        { type: 'IndustriesWeServe', id: 'LIST' },
      ],
    }),

    deleteIndustriesWeServe: builder.mutation<IIndustriesWeServe, string>({
      query: (id) => ({ url: `/industries-we-serve/${id}`, method: 'DELETE' }),
      transformResponse: (response: IndustriesResponse) => response.data as IIndustriesWeServe,
      invalidatesTags: (_r, _e, id) => [
        { type: 'IndustriesWeServe', id },
        { type: 'IndustriesWeServe', id: 'LIST' },
      ],
    }),
  }),
})

export const {
  useGetIndustriesWeServeQuery,
  useCreateIndustriesWeServeMutation,
  useUpdateIndustriesWeServeMutation,
  useDeleteIndustriesWeServeMutation,
} = industriesWeServeApi
