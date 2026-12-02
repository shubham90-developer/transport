import { Document } from "mongoose";

export interface IContact extends Document {
  fullName: string;
  emailAddress: string;
  phone: string;
  message: string;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}
