import { Document } from "mongoose";

export interface IBlog extends Document {
  title: string;
  subtitle: string;
  badge: string;
  img: string;
  shortDesc: string;
  desc: string;
  quote: string;
  responsibility: string;
  category: string;
  status: "active" | "inactive";
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}
