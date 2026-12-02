import { Document } from "mongoose";

export interface ITestimonials extends Document {
  clientName: string;
  designation: string;
  desc: string;
  rating: string;
  img: string;
  createdAt: Date;
  updatedAt: Date;
}
