import { Document } from "mongoose";

export interface IHighlight {
  title: string;
}
export interface IOverviewValues {
  title: string;
  shortDesc: string;
}
export interface ICoreValues {
  icon: string;
  title: string;
  shortDesc: string;
}

export interface IAboutUs extends Document {
  title: string;
  subTitle: string;
  shortDesc: string;
  img: string;
  imgOverTitle: string;
  values: IHighlight[];

  overviewTitle: string;
  overviewSubTitle: string;
  overviewShortDesc: string;
  overviewDesc: string;
  overviewValues: IOverviewValues[];

  corrvalueTitle: string;
  corrvalueSubTitle: string;
  corrvalue: ICoreValues[];

  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}
