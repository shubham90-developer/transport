import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export type ClientStatus = "active" | "inactive";

export interface IClients {
  _id: string;
  logo: string;
  status: ClientStatus;
  createdAt: string;
  updatedAt: string;
}

interface ClientsResponse<T> {
  success: boolean;
  statusCode?: number;
  message: string;
  data: T;
}

export const clientsApi = createApi({
  reducerPath: "clientsApi",

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
  }),

  tagTypes: ["Clients"],

  endpoints: (builder) => ({
    getClients: builder.query<IClients[], void>({
      query: () => "/our-clients", // adjust to your backend route
      transformResponse: (res: ClientsResponse<IClients[]>) => res.data ?? [],
      providesTags: (result) => [
        ...(result ?? []).map(({ _id }) => ({
          type: "Clients" as const,
          id: _id,
        })),
        { type: "Clients" as const, id: "LIST" },
      ],
    }),
  }),
});

export const { useGetClientsQuery } = clientsApi;
