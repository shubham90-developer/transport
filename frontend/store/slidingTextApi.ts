import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export interface ISlidingText {
  _id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
}

export type SlidingTextPayload = Pick<ISlidingText, "title">;

interface IApiResponse<T> {
  success: boolean;
  statusCode?: number;
  message: string;
  data: T;
}

const TAG = "SlidingText" as const;
const LIST_TAG = { type: TAG, id: "LIST" } as const;

export const slidingTextApi = createApi({
  reducerPath: "slidingTextApi",

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
  }),

  tagTypes: [TAG],

  endpoints: (builder) => ({
    getSlidingText: builder.query<ISlidingText[], void>({
      query: () => "/sliding-text", // adjust to your backend route
      transformResponse: (res: IApiResponse<ISlidingText[]>) => res.data ?? [],
      providesTags: (result) => [
        LIST_TAG,
        ...(result ?? []).map(({ _id }) => ({ type: TAG, id: _id })),
      ],
    }),
  }),
});

export const { useGetSlidingTextQuery } = slidingTextApi;
