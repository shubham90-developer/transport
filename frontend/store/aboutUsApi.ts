import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export interface IHighlight {
  title: string;
}

export interface IOverviewValues {
  title: string;
  shortDesc: string;
}

export interface ICoreValues {
  icon: string;
  title: string;
  shortDesc: string;
}

export interface IAboutUs {
  _id: string;
  title: string;
  subTitle: string;
  shortDesc: string;
  img: string;
  imgOverTitle: string;
  values: IHighlight[];

  overviewTitle: string;
  overviewSubTitle: string;
  overviewShortDesc: string;
  overviewDesc: string;
  overviewValues: IOverviewValues[];

  corrvalueTitle: string;
  corrvalueSubTitle: string;
  corrvalue: ICoreValues[];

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

const TAG = "AboutUs" as const;
const LIST_TAG = { type: TAG, id: "LIST" } as const;

export const aboutUsApi = createApi({
  reducerPath: "aboutUsApi",

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
  }),

  tagTypes: [TAG],

  endpoints: (builder) => ({
    getAboutUs: builder.query<IAboutUs[], void>({
      query: () => "about-us",
      transformResponse: (res: IApiResponse<IAboutUs | IAboutUs[]>) =>
        Array.isArray(res.data) ? res.data : res.data ? [res.data] : [],
      providesTags: (result) => [
        LIST_TAG,
        ...(result ?? []).map(({ _id }) => ({ type: TAG, id: _id })),
      ],
    }),
  }),
});

export const { useGetAboutUsQuery } = aboutUsApi;
