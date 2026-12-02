import { Document } from "mongoose";

export interface ITerms extends Document {
  title: string;
  subTitle: string;
  shortDesc: string;
  content: string;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}
