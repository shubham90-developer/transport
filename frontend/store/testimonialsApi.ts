import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export interface ITestimonial {
  _id: string;
  clientName: string;
  designation: string;
  desc: string;
  rating: string;
  img: string;
  createdAt?: string;
  updatedAt?: string;
}

interface TestimonialResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
}

export const testimonialsApi = createApi({
  reducerPath: "testimonialsApi",

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
  }),

  tagTypes: ["Testimonial"],

  endpoints: (builder) => ({
    // list (client-side search + pagination in Testimonials.tsx, so no params)
    getTestimonials: builder.query<ITestimonial[], void>({
      query: () => ({
        url: "/testimonials",
        method: "GET",
      }),

      transformResponse: (response: TestimonialResponse<ITestimonial[]>) =>
        response.data ?? [],

      providesTags: (result) =>
        result
          ? [
              ...result.map(({ _id }) => ({
                type: "Testimonial" as const,
                id: _id,
              })),
              { type: "Testimonial" as const, id: "LIST" },
            ]
          : [{ type: "Testimonial" as const, id: "LIST" }],
    }),
  }),
});

export const { useGetTestimonialsQuery } = testimonialsApi;
