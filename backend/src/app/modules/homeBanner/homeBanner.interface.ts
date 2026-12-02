import { Document } from "mongoose";

export interface IBannerTitle {
  line1: string;
  highlight: string;
  line2: string;
}

export interface IBannerStat {
  value: string;
  label: string;
}

export interface IHomeBanner extends Document {
  eyebrow: string;
  title: IBannerTitle;
  subTitle: string;
  highlight: string;
  shortDesc: string;
  cta: string;
  ctaNote?: string;
  stats: IBannerStat[];
  bgImage?: string;
  bgVideo?: string;
  order: number;
  status: "active" | "inactive";
  createdAt: Date;
  updatedAt: Date;
}
