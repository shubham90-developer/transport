import { Document } from "mongoose";

export interface IPrivacyPolicy extends Document {
  title: string;
  subTitle: string;
  shortDesc: string;
  content: string;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}
