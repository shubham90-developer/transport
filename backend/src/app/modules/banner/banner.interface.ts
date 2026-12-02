import { Document } from "mongoose";

export interface IBanner extends Document {
  title: string;
  subtitle: string;
  quoteTitle: string;
  img: string;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}
