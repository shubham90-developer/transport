import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export type CareerStatus = "active" | "inactive";

export interface ICareer {
  _id: string;
  jobTitle: string;
  location: string;
  shortDesc: string;
  img: string;
  jobPostedDate: string;
  jobType: string;
  role: string;
  responsibility: string;
  category: string;
  status: CareerStatus;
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

const TAG = "Career" as const;
const LIST_TAG = { type: TAG, id: "LIST" } as const;

export const careerApi = createApi({
  reducerPath: "careerApi",

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
  }),

  tagTypes: [TAG],

  endpoints: (builder) => ({
    getCareers: builder.query<ICareer[], void>({
      query: () => "/career", // adjust to your backend route
      transformResponse: (res: IApiResponse<ICareer[]>) => res.data ?? [],
      providesTags: (result) => [
        LIST_TAG,
        ...(result ?? []).map(({ _id }) => ({ type: TAG, id: _id })),
      ],
    }),
  }),
});

export const { useGetCareersQuery } = careerApi;
