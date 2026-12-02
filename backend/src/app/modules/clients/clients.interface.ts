import { Document } from "mongoose";

export interface IClients extends Document {
  logo: string;
  status: "active" | "inactive";
  createdAt: Date;
  updatedAt: Date;
}
