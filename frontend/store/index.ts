import { configureStore } from "@reduxjs/toolkit";
import { homeBannerApi } from "./homeBannerApi";
import { clientsApi } from "./clientsApi";
import { counterApi } from "./counterApi";
import { whyChooseUsApi } from "./whyChooseUsApi";
import { slidingTextApi } from "./slidingTextApi";
import { aboutUsApi } from "./aboutUsApi";
import { teamApi } from "./ourTeamApi";
import { globalFootprintApi } from "./globalFootprintApi";
import { bannerApi } from "./bannerApi";
import { industriesWeServeApi } from "./IndustriesWeServeApi";
import { blogApi } from "./blogApi";
import { careerApi } from "./careerApi";
import { faqApi } from "./faqApi";
import { testimonialsApi } from "./testimonialsApi";
import { servicesApi } from "./servicesApi";
import { privacyApi } from "./privacyPolicyApi";
import { termsApi } from "./termsApi";
import { contactApi } from "./contactApi";
import { settingApi } from "./settingApi";
import { seoPagesApi } from "./seoPagesApi";
import { serviceInquiryApi } from "./serviceInquiryApi";
import { galleryApi } from "./galleryApi";

export const store = configureStore({
  reducer: {
    homeBannerApi: homeBannerApi.reducer,
    clientsApi: clientsApi.reducer,
    counterApi: counterApi.reducer,
    whyChooseUsApi: whyChooseUsApi.reducer,
    slidingTextApi: slidingTextApi.reducer,
    aboutUsApi: aboutUsApi.reducer,
    teamApi: teamApi.reducer,
    globalFootprintApi: globalFootprintApi.reducer,
    bannerApi: bannerApi.reducer,
    industriesWeServeApi: industriesWeServeApi.reducer,
    blogApi: blogApi.reducer,
    careerApi: careerApi.reducer,
    faqApi: faqApi.reducer,
    testimonialsApi: testimonialsApi.reducer,
    servicesApi: servicesApi.reducer,
    privacyApi: privacyApi.reducer,
    termsApi: termsApi.reducer,
    contactApi: contactApi.reducer,
    settingApi: settingApi.reducer,
    seoPagesApi: seoPagesApi.reducer,
    serviceInquiryApi: serviceInquiryApi.reducer,
    galleryApi: galleryApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({ serializableCheck: false }).concat(
      homeBannerApi.middleware,
      clientsApi.middleware,
      counterApi.middleware,
      whyChooseUsApi.middleware,
      slidingTextApi.middleware,
      aboutUsApi.middleware,
      teamApi.middleware,
      globalFootprintApi.middleware,
      bannerApi.middleware,
      industriesWeServeApi.middleware,
      blogApi.middleware,
      careerApi.middleware,
      faqApi.middleware,
      testimonialsApi.middleware,
      servicesApi.middleware,
      privacyApi.middleware,
      termsApi.middleware,
      contactApi.middleware,
      settingApi.middleware,
      seoPagesApi.middleware,
      serviceInquiryApi.middleware,
      galleryApi.middleware,
    ),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
