import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export interface IndustryValue {
  _id: string;
  title: string;
  subTitle: string;
  img: string;
}

export interface IIndustriesWeServe {
  _id: string;
  title: string;
  subtitle: string;
  shortdesc: string;
  titleDesc: string;
  industries: IndustryValue[];
  createdAt: string;
  updatedAt: string;
}

interface IndustriesResponse {
  success: boolean;
  statusCode?: number;
  message: string;
  data: IIndustriesWeServe | IIndustriesWeServe[];
}

export const industriesWeServeApi = createApi({
  reducerPath: "industriesWeServeApi",

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
  }),

  tagTypes: ["IndustriesWeServe"],

  endpoints: (builder) => ({
    getIndustriesWeServe: builder.query<IIndustriesWeServe[], void>({
      query: () => "/industries-we-serve", // adjust to your backend route

      transformResponse: (
        response: IndustriesResponse,
      ): IIndustriesWeServe[] =>
        Array.isArray(response.data)
          ? response.data
          : response.data
            ? [response.data]
            : [],

      providesTags: (result) => [
        ...(result ?? []).map(({ _id }) => ({
          type: "IndustriesWeServe" as const,
          id: _id,
        })),
        { type: "IndustriesWeServe" as const, id: "LIST" },
      ],
    }),
  }),
});

export const { useGetIndustriesWeServeQuery } = industriesWeServeApi;
