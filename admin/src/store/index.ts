import { configureStore } from '@reduxjs/toolkit'

import authSlice from './authSlice'
import { apiSlice } from './apiSlice'

// content / pages
import { homeBannerApi } from './homeBanner'
import { bannerApi } from './bannerApi'
import { aboutUsApi } from './aboutUsApi'
import { counterApi } from './counterApi'
import { whyChooseUsApi } from './whyChooseUsApi'
import { howToOrderApi } from './howToOrderApi'
import { industriesWeServeApi } from './IndustriesWeServeApi'

// @ts-ignore
import { globalFootprintApi } from './globalFootprintApi'
import { slidingTextApi } from './slidingTextApi'
import { seoPagesApi } from './seoPagesApi'
import { settingApi } from './settingApi'

// legal / support
import { faqApi } from './faqApi'
import { privacyApi } from './privacyPolicyApi'
import { termsApi } from './termsApi'

// catalog
import { categoryApi } from './categoriesApi'
import { productsApi } from './productsApi'
import { servicesApi } from './servicesApi'

// people / entries
import { clientsApi } from './clientsApi'
import { teamApi } from './ourTeamApi'
import { testimonialsApi } from './testimonialsApi'
import { careerApi } from './careerApi'
import { blogApi } from './blogApi'

// enquiries
import { contactApi } from './contactApi'
import { serviceInquiryApi } from './serviceInquiryApi'
import productEnquiryApi from './productEnquiriesApi'
import { galleryApi } from './galleryApi'

export const store = configureStore({
  reducer: {
    auth: authSlice,
    [apiSlice.reducerPath]: apiSlice.reducer,

    // content / pages
    [homeBannerApi.reducerPath]: homeBannerApi.reducer,
    [bannerApi.reducerPath]: bannerApi.reducer,
    [aboutUsApi.reducerPath]: aboutUsApi.reducer,
    [counterApi.reducerPath]: counterApi.reducer,
    [whyChooseUsApi.reducerPath]: whyChooseUsApi.reducer,
    [howToOrderApi.reducerPath]: howToOrderApi.reducer,
    [industriesWeServeApi.reducerPath]: industriesWeServeApi.reducer,
    [galleryApi.reducerPath]: galleryApi.reducer,
    [globalFootprintApi.reducerPath]: globalFootprintApi.reducer,
    [slidingTextApi.reducerPath]: slidingTextApi.reducer,
    [seoPagesApi.reducerPath]: seoPagesApi.reducer,
    [settingApi.reducerPath]: settingApi.reducer,

    // legal / support
    [faqApi.reducerPath]: faqApi.reducer,
    [privacyApi.reducerPath]: privacyApi.reducer,
    [termsApi.reducerPath]: termsApi.reducer,

    // catalog
    [categoryApi.reducerPath]: categoryApi.reducer,
    [productsApi.reducerPath]: productsApi.reducer,
    [servicesApi.reducerPath]: servicesApi.reducer,

    // people / entries
    [clientsApi.reducerPath]: clientsApi.reducer,
    [teamApi.reducerPath]: teamApi.reducer,
    [testimonialsApi.reducerPath]: testimonialsApi.reducer,
    [careerApi.reducerPath]: careerApi.reducer,
    [blogApi.reducerPath]: blogApi.reducer,

    // enquiries
    [contactApi.reducerPath]: contactApi.reducer,
    [serviceInquiryApi.reducerPath]: serviceInquiryApi.reducer,
    [productEnquiryApi.reducerPath]: productEnquiryApi.reducer,
  },

  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({ serializableCheck: false }).concat(
      apiSlice.middleware,

      // content / pages
      homeBannerApi.middleware,
      bannerApi.middleware,
      aboutUsApi.middleware,
      counterApi.middleware,
      whyChooseUsApi.middleware,
      howToOrderApi.middleware,
      industriesWeServeApi.middleware,
      globalFootprintApi.middleware,
      slidingTextApi.middleware,
      seoPagesApi.middleware,
      settingApi.middleware,
      galleryApi.middleware,

      // legal / support
      faqApi.middleware,
      privacyApi.middleware,
      termsApi.middleware,

      // catalog
      categoryApi.middleware,
      productsApi.middleware,
      servicesApi.middleware,

      // people / entries
      clientsApi.middleware,
      teamApi.middleware,
      testimonialsApi.middleware,
      careerApi.middleware,
      blogApi.middleware,

      // enquiries
      contactApi.middleware,
      serviceInquiryApi.middleware,
      productEnquiryApi.middleware,
    ),
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
