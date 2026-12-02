import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export interface IBanner {
  _id: string;
  title: string;
  subtitle: string;
  quoteTitle: string;
  img: string;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

interface BannerResponse<T> {
  success: boolean;
  statusCode?: number;
  message: string;
  data: T;
}

export const bannerApi = createApi({
  reducerPath: "bannerApi",

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
  }),

  tagTypes: ["Banner"],

  endpoints: (builder) => ({
    getBanner: builder.query<IBanner[], void>({
      query: () => "/banner", // adjust to your backend route
      transformResponse: (
        res: BannerResponse<IBanner | IBanner[]>,
      ): IBanner[] =>
        Array.isArray(res.data) ? res.data : res.data ? [res.data] : [],
      providesTags: (result) => [
        ...(result ?? []).map(({ _id }) => ({
          type: "Banner" as const,
          id: _id,
        })),
        { type: "Banner" as const, id: "LIST" },
      ],
    }),
  }),
});

export const { useGetBannerQuery } = bannerApi;
