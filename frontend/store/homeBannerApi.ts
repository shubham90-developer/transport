import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export interface IBannerTitle {
  line1: string;
  highlight: string;
  line2: string;
}

export interface IBannerStat {
  value: string;
  label: string;
}

export type HomeBannerStatus = "active" | "inactive";

export interface IHomeBanner {
  _id: string;
  eyebrow: string;
  title: IBannerTitle;
  subTitle: string;
  highlight: string;
  shortDesc: string;
  cta: string;
  ctaNote?: string;
  stats: IBannerStat[];
  bgImage?: string;
  bgVideo?: string;
  order: number;
  status: HomeBannerStatus;
  createdAt: string;
  updatedAt: string;
}

interface HomeBannerResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

export const homeBannerApi = createApi({
  reducerPath: "homeBannerApi",

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
  }),

  tagTypes: ["HomeBanner"],

  endpoints: (builder) => ({
    getHomeBanner: builder.query<
      IHomeBanner[],
      { status?: HomeBannerStatus } | void
    >({
      query: (args) => ({
        url: "/home-banner",
        method: "GET",
        params: args?.status ? { status: args.status } : undefined,
      }),
      transformResponse: (response: HomeBannerResponse<IHomeBanner[]>) =>
        response.data ?? [],
      providesTags: (result) => [
        ...(result ?? []).map(({ _id }) => ({
          type: "HomeBanner" as const,
          id: _id,
        })),
        { type: "HomeBanner" as const, id: "LIST" },
      ],
    }),
  }),
});

export const { useGetHomeBannerQuery } = homeBannerApi;
