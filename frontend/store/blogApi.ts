import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export type BlogStatus = "active" | "inactive";

export interface IBlog {
  _id: string;
  title: string;
  subtitle: string;
  badge: string;
  img: string;
  shortDesc: string;
  desc: string;
  quote: string;
  responsibility: string;
  category: string;
  status: BlogStatus;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

interface IApiResponse<T> {
  success: boolean;
  statusCode?: number;
  message: string;
  data: T;
}

const TAG = "Blog" as const;
const LIST_TAG = { type: TAG, id: "LIST" } as const;

export const blogApi = createApi({
  reducerPath: "blogApi",

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
  }),

  tagTypes: [TAG],

  endpoints: (builder) => ({
    getBlogs: builder.query<IBlog[], void>({
      query: () => "/blog", // adjust to your backend route
      transformResponse: (res: IApiResponse<IBlog[]>) => res.data ?? [],
      providesTags: (result) => [
        LIST_TAG,
        ...(result ?? []).map(({ _id }) => ({ type: TAG, id: _id })),
      ],
    }),
  }),
});

export const { useGetBlogsQuery } = blogApi;
