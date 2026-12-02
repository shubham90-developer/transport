import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export interface IGlobalFootprint {
  _id: string;
  title: string;
  subtitle: string;
  shortdesc: string;
  img: string;
  country: string;
  location: string;
  headquarters: string;
  ofcDesc: string;
  createdAt: string;
  updatedAt: string;
}

interface IApiResponse<T> {
  success: boolean;
  statusCode?: number;
  message: string;
  data: T;
}

const TAG = "GlobalFootprint" as const;
const LIST_TAG = { type: TAG, id: "LIST" } as const;

export const globalFootprintApi = createApi({
  reducerPath: "globalFootprintApi",

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
  }),

  tagTypes: [TAG],

  endpoints: (builder) => ({
    getGlobalFootprint: builder.query<IGlobalFootprint[], void>({
      query: () => "/global-footprint", // adjust to your backend route
      transformResponse: (
        res: IApiResponse<IGlobalFootprint | IGlobalFootprint[]>,
      ): IGlobalFootprint[] =>
        Array.isArray(res.data) ? res.data : res.data ? [res.data] : [],
      providesTags: (result) => [
        LIST_TAG,
        ...(result ?? []).map(({ _id }) => ({ type: TAG, id: _id })),
      ],
    }),
  }),
});

export const { useGetGlobalFootprintQuery } = globalFootprintApi;
