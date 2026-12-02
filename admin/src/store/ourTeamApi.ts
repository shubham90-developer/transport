import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import type { RootState } from '@/store'

export type TeamStatus = 'active' | 'inactive'

export interface ITeam {
  _id: string
  name: string
  designation: string
  image: string
  status: TeamStatus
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

const TAG = 'Team' as const
const LIST_TAG = { type: TAG, id: 'LIST' } as const

const unwrap = <T>(response: IApiResponse<T>) => response.data

export const teamApi = createApi({
  reducerPath: 'teamApi',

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
    getTeam: builder.query<ITeam[], void>({
      query: () => '/our-team', // adjust to your backend route
      transformResponse: (res: IApiResponse<ITeam[]>) => res.data ?? [],
      providesTags: (result) => [LIST_TAG, ...(result ?? []).map(({ _id }) => ({ type: TAG, id: _id }))],
    }),

    createTeam: builder.mutation<ITeam, FormData>({
      query: (body) => ({ url: '/our-team', method: 'POST', body }),
      transformResponse: unwrap<ITeam>,
      invalidatesTags: [LIST_TAG],
    }),

    updateTeam: builder.mutation<ITeam, { id: string; data: FormData }>({
      query: ({ id, data }) => ({ url: `/our-team/${id}`, method: 'PUT', body: data }),
      transformResponse: unwrap<ITeam>,
      invalidatesTags: (_res, _err, { id }) => [{ type: TAG, id }, LIST_TAG],
    }),

    deleteTeam: builder.mutation<ITeam, string>({
      query: (id) => ({ url: `/our-team/${id}`, method: 'DELETE' }),
      transformResponse: unwrap<ITeam>,
      invalidatesTags: (_res, _err, id) => [{ type: TAG, id }, LIST_TAG],
    }),
  }),
})

export const { useGetTeamQuery, useCreateTeamMutation, useUpdateTeamMutation, useDeleteTeamMutation } = teamApi
