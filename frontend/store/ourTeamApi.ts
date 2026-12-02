import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export type TeamStatus = "active" | "inactive";

export interface ITeam {
  _id: string;
  name: string;
  designation: string;
  image: string;
  status: TeamStatus;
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

const TAG = "Team" as const;
const LIST_TAG = { type: TAG, id: "LIST" } as const;

export const teamApi = createApi({
  reducerPath: "teamApi",

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
  }),

  tagTypes: [TAG],

  endpoints: (builder) => ({
    getTeam: builder.query<ITeam[], void>({
      query: () => "/our-team", // adjust to your backend route
      transformResponse: (res: IApiResponse<ITeam[]>) => res.data ?? [],
      providesTags: (result) => [
        LIST_TAG,
        ...(result ?? []).map(({ _id }) => ({ type: TAG, id: _id })),
      ],
    }),
  }),
});

export const { useGetTeamQuery } = teamApi;
