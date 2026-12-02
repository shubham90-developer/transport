import { Document } from "mongoose";

export interface IFeature {
  icon: string;
  title: string;
}

export interface IWhyChooseUs extends Document {
  title: string;
  subTitle: string;
  image: string;
  features: IFeature[];
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}
