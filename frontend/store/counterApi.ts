import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

/* ----------------------------- Types ----------------------------- */

// matches the backend ICounter (mongoose) interface
export interface ICounter {
  _id: string;
  title: string;
  subtitle: string;
  HappyClients: string;
  Cities: string;
  ClientSatisfaction: string;
  isDeleted: boolean;
  createdAt: string; // Date is serialised to an ISO string over JSON
  updatedAt: string;
}

// what we send on create / update
export type CounterPayload = Pick<
  ICounter,
  "title" | "subtitle" | "HappyClients" | "Cities" | "ClientSatisfaction"
>;

// the three counter values (handy for mapping in the UI)
export const COUNTER_FIELDS = [
  "HappyClients",
  "Cities",
  "ClientSatisfaction",
] as const;

export type CounterField = (typeof COUNTER_FIELDS)[number];

interface CounterResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

/* ----------------------------- API ----------------------------- */

export const counterApi = createApi({
  reducerPath: "counterApi",

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
  }),

  tagTypes: ["Counter"],

  endpoints: (builder) => ({
    getCounter: builder.query<ICounter[], void>({
      query: () => ({ url: "/counter", method: "GET" }),

      // API may return one object, an array, or null; hide soft-deleted items
      transformResponse: (
        response: CounterResponse<ICounter | ICounter[] | null>,
      ): ICounter[] => {
        if (!response?.data) return [];
        const list = Array.isArray(response.data)
          ? response.data
          : [response.data];
        return list.filter((c) => !c.isDeleted);
      },

      providesTags: (result) => [
        ...(result ?? []).map(({ _id }) => ({
          type: "Counter" as const,
          id: _id,
        })),
        { type: "Counter" as const, id: "LIST" },
      ],
    }),
  }),
});

export const { useGetCounterQuery } = counterApi;
