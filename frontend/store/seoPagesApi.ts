import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const SEO_SECTION_KEYS = [
  "about",
  "services",
  "servicesDetails",
  "product",
  "productDetails",
  "news",
  "newsDetails",
  "career",
  "contact",
  "award",
  "ourPartner",
  "mediaCoverage",
  "gallery",
  "faq",
  "privacy",
  "terms",
] as const;

export type SeoSectionKey = (typeof SEO_SECTION_KEYS)[number];

// aboutTitle, aboutSubTitle, aboutBgImage, servicesTitle, ... (matches ISEOPages on the backend)
type SeoFields = { [K in SeoSectionKey as `${K}Title`]: string } & {
  [K in SeoSectionKey as `${K}SubTitle`]: string;
} & {
  [K in SeoSectionKey as `${K}BgImage`]: string;
};

export type ISeoPages = SeoFields & {
  _id: string;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
};

interface IApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

const TAG = "SeoPages" as const;
const LIST_TAG = { type: TAG, id: "LIST" } as const;

export const seoPagesApi = createApi({
  reducerPath: "seoPagesApi",

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
  }),

  tagTypes: [TAG],

  endpoints: (builder) => ({
    getSeoPages: builder.query<ISeoPages[], void>({
      query: () => "seo-pages", // adjust to your backend route
      transformResponse: (res: IApiResponse<ISeoPages | ISeoPages[]>) =>
        Array.isArray(res.data) ? res.data : res.data ? [res.data] : [],
      providesTags: (result) => [
        LIST_TAG,
        ...(result ?? []).map(({ _id }) => ({ type: TAG, id: _id })),
      ],
    }),
  }),
});

export const { useGetSeoPagesQuery } = seoPagesApi;
