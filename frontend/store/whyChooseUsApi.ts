import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export interface IFeature {
  icon: string;
  title: string;
}

export interface IWhyChooseUs {
  _id: string;
  title: string;
  subTitle: string;
  image: string;
  features: IFeature[];
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

interface IApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

const TAG = "WhyChooseUs" as const;
const LIST_TAG = { type: TAG, id: "LIST" } as const;

export const whyChooseUsApi = createApi({
  reducerPath: "whyChooseUsApi",

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
  }),

  tagTypes: [TAG],

  endpoints: (builder) => ({
    getWhyChooseUs: builder.query<IWhyChooseUs[], void>({
      query: () => "why-choose-us",
      transformResponse: (res: IApiResponse<IWhyChooseUs[]>) => res.data ?? [],
      providesTags: (result) => [
        LIST_TAG,
        ...(result ?? []).map(({ _id }) => ({ type: TAG, id: _id })),
      ],
    }),
  }),
});

export const { useGetWhyChooseUsQuery } = whyChooseUsApi;
