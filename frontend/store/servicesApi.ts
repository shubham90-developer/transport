import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export interface IKeyPoint {
  icon: string;
  title: string;
  subtitle: string;
}
export interface IWhatsInclude {
  img: string;
  title: string;
  subtitle: string;
}
export interface IPlace {
  title: string;
}
export interface IHowItWork {
  icon: string;
  title: string;
  subtitle: string;
}

export interface IService {
  _id: string;
  icon: string;
  title: string;
  subtitle: string;
  shortdesc: string;
  desc: string;
  vectorImg: string;
  img: string;
  keyPoints: IKeyPoint[];
  whatsInclude: IWhatsInclude[];
  placeTitle: string;
  placeSubTitle: string;
  places: IPlace[];
  howItWorkTitle: string;
  howItWorkSubTitle: string;
  howItWorks: IHowItWork[];
  createdAt: string;
  updatedAt: string;
}

interface ServiceResponse {
  success: boolean;
  statusCode?: number;
  message: string;
  data: IService | IService[];
}

export const servicesApi = createApi({
  reducerPath: "servicesApi",

  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
  }),

  tagTypes: ["Service"],

  endpoints: (builder) => ({
    getServices: builder.query<IService[], void>({
      // change to wherever you mounted servicesRouter
      query: () => "/services",
      transformResponse: (response: ServiceResponse): IService[] =>
        Array.isArray(response.data)
          ? response.data
          : response.data
            ? [response.data]
            : [],
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ _id }) => ({
                type: "Service" as const,
                id: _id,
              })),
              { type: "Service" as const, id: "LIST" },
            ]
          : [{ type: "Service" as const, id: "LIST" }],
    }),

    getServiceById: builder.query<IService, string>({
      query: (id) => `/services/${id}`,
      transformResponse: (response: ServiceResponse) =>
        response.data as IService,
      providesTags: (_r, _e, id) => [{ type: "Service", id }],
    }),
  }),
});

export const { useGetServicesQuery, useGetServiceByIdQuery } = servicesApi;
