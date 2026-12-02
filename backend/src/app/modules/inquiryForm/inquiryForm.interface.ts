import { Document, Types } from "mongoose";

export interface IInquiryForm extends Document {
  // Step 1: multi-select ("Select one or more")
  services: Types.ObjectId[];

  // Step 2: urgency
  requirements: "urgent" | "not_urgent" | "just_checking";

  // Step 3: requirement
  qty: number;
  startDate: Date;
  typeOfWorkforce: "professional" | "non-professional";
  gender: "male" | "female" | "any";
  budget: number;
  budgetType: "monthly" | "yearly";

  // Step 4: contact details
  fullName: string;
  email: string;
  mobile: string;
  alternateMobile?: string;

  // Step 5: company details
  companyName: string;
  companyWeb?: string;
  companyEmail?: string;
  companyGST?: string;

  // Step 6: site address
  companyAddress: string;
  country: string;
  state: string;
  city: string;
  pincode: string;
  landmark?: string;

  // Step 7: documents (up to 5) and note
  documents: string[];
  note?: string;

  createdAt: Date;
  updatedAt: Date;
}
