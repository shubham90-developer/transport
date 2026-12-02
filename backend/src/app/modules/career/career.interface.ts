import { Document } from "mongoose";

export interface ICareer extends Document {
  jobTitle: string;
  location: string;
  shortDesc: string;
  img: string;
  jobPostedDate: string;
  jobType: string;
  role: string;
  responsibility: string;
  category: string;
  status: "active" | "inactive";
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}
