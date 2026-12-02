import { Document } from "mongoose";

export interface IkeyPointsValue {
  icon: string;
  title: string;
  subtitle: string;
}
export interface IwhatsIncludeValue {
  img: string;
  title: string;
  subtitle: string;
}
export interface IPlacesValue {
  title: string;
}
export interface IHowItWorks {
  icon: string;
  title: string;
  subtitle: string;
}

export interface IServices extends Document {
  icon: string;
  title: string;
  subtitle: string;
  shortdesc: string;
  desc: string;
  vectorImg: string;
  img: string;
  keyPoints: IkeyPointsValue[];
  whatsInclude: IwhatsIncludeValue[];
  placeTitle: string;
  placeSubTitle: string;
  places: IPlacesValue[];
  howItWorkTitle: string;
  howItWorkSubTitle: string;
  howItWorks: IHowItWorks[];
  createdAt: Date;
  updatedAt: Date;
}
