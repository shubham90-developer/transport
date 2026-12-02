import React from "react";
import HomeBanner from "./pages/HomeBanner";
import OurClients from "./pages/OurClients";
import ServicesCards from "./pages/ServicesCards";
import Counter from "./pages/Counter";
import WhyChooseUs from "./pages/WhyChooseUs";
import AboutUs from "./pages/AboutUs";
import GlobalFootprint from "./pages/GlobalFootprint";
import Banner from "./pages/Banner";
import IndustriesWeServer from "./pages/IndustriesWeServer";
import Blog from "./pages/Blog";
import SlidingText from "./pages/SlidingText";

const page = () => {
  return (
    <>
      <HomeBanner />
      <OurClients />
      <ServicesCards />
      <Counter />
      <WhyChooseUs />
      <SlidingText />
      <AboutUs />
      <GlobalFootprint />
      <Banner />
      <IndustriesWeServer />
      <Blog />
    </>
  );
};

export default page;
