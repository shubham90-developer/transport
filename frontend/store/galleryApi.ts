import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export type GalleryStatus = "active" | "inactive";

export interface IGallery {
  _id: string;
  img?: string;
  video?: string;
  status: GalleryStatus;
  createdAt: string;
  updatedAt: string;
}

interface GalleryResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

export const galleryApi = createApi({
  reducerPath: "galleryApi",

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
  }),

  tagTypes: ["Gallery"],

  endpoints: (builder) => ({
    getGallery: builder.query<IGallery[], { status?: GalleryStatus } | void>({
      query: (args) => ({
        url: "/gallery",
        method: "GET",
        params: args?.status ? { status: args.status } : undefined,
      }),
      transformResponse: (response: GalleryResponse<IGallery[]>) =>
        response.data ?? [],
      providesTags: (result) => [
        ...(result ?? []).map(({ _id }) => ({
          type: "Gallery" as const,
          id: _id,
        })),
        { type: "Gallery" as const, id: "LIST" },
      ],
    }),

    getGalleryById: builder.query<IGallery, string>({
      query: (id) => `/gallery/${id}`,
      transformResponse: (response: GalleryResponse<IGallery>) => response.data,
      providesTags: (_r, _e, id) => [{ type: "Gallery", id }],
    }),
  }),
});

export const { useGetGalleryQuery, useGetGalleryByIdQuery } = galleryApi;
