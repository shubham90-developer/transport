import { Metadata } from "next";
import EnquiryForm from "./components/EnquiryForm";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about Narode Transport: integrated security, facility management and maintenance services for safer, cleaner and better-managed sites.",
  openGraph: {
    title: "About Us | Narode Transport",
    description:
      "Learn about Narode Transport: integrated security, facility management and maintenance services.",
    type: "website",
  },
};

const EnquiryFormPage = () => {
  return (
    <main>
      <Suspense fallback={<div>Loading...</div>}>
        <EnquiryForm />
      </Suspense>
    </main>
  );
};

export default EnquiryFormPage;
