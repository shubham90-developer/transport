import { Document } from "mongoose";

export interface ISlidingText extends Document {
  title: string;
  createdAt: Date;
  updatedAt: Date;
}
