import { Document } from "mongoose";

export interface IGallery extends Document {
  img?: string;
  video?: string;
  status: "active" | "inactive";
  createdAt: Date;
  updatedAt: Date;
}
