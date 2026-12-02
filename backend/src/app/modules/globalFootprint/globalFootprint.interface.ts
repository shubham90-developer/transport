import { Document } from "mongoose";

export interface IGlobalFootprint extends Document {
  title: string;
  subtitle: string;
  shortdesc: string;
  img: string;
  country: string;
  location: string;
  headquarters: string;
  ofcDesc: string;
  createdAt: Date;
  updatedAt: Date;
}
