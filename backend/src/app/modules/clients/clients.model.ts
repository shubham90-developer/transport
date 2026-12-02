import mongoose, { Schema } from "mongoose";
import { IClients } from "./clients.interface";

const clientsSchema = new Schema<IClients>(
  {
    logo: { type: String, required: true, trim: true },
    status: { type: String, enum: ["active", "inactive"], default: "active" },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret: any) => {
        const fmt = (d: Date) =>
          new Date(d).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
        ret.createdAt = fmt(ret.createdAt);
        ret.updatedAt = fmt(ret.updatedAt);
        return ret;
      },
    },
  },
);

export const Clients = mongoose.model<IClients>("Clients", clientsSchema);
