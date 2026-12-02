import { Document } from "mongoose";

export interface ICounter extends Document {
  title: string;
  subtitle: string;
  HappyClients: string;
  Cities: string;
  ClientSatisfaction: string;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}
