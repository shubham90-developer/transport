import mongoose, { Schema } from "mongoose";
import { ICounter } from "./counter.interface";

const str = { type: String, required: true, trim: true };

const counterSchema = new Schema<ICounter>(
  {
    title: str,
    subtitle: str,
    HappyClients: str,
    Cities: str,
    ClientSatisfaction: str,
    isDeleted: { type: Boolean, default: false },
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

export const Counter = mongoose.model<ICounter>("Counter", counterSchema);
