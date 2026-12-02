import { Document } from "mongoose";

export interface industriesValue {
  title: string;
  subTitle: string;
  img: string;
}

export interface IIndustriesWeServe extends Document {
  title: string;
  subtitle: string;
  shortdesc: string;
  titleDesc: string;
  industries: industriesValue[];
  createdAt: Date;
  updatedAt: Date;
}
