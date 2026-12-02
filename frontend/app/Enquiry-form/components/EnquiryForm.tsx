"use client";

import React, { useEffect, useState } from "react";
import type { IconType } from "react-icons";
import {
  BsArrowLeft,
  BsArrowUpRight,
  BsBuilding,
  BsCalendar3,
  BsBriefcase,
  BsEnvelope,
  BsEye,
  BsFileEarmarkPdf,
  BsGenderAmbiguous,
  BsGenderFemale,
  BsGenderMale,
  BsPaperclip,
  BsPeople,
  BsWallet2,
  BsXLg,
  BsGeoAlt,
  BsGlobe2,
  BsPencil,
  BsPerson,
  BsPinMap,
  BsSignpost,
} from "react-icons/bs";
import { useGetServicesQuery } from "@/store/servicesApi";
import {
  Urgency,
  useCreateServiceInquiryMutation,
} from "@/store/serviceInquiryApi";

// services that make "preferred gender" compulsory (matched by title)
const GENDER_REQUIRED = /housekeeping|manpower|security/i;

const URGENCY = [
  {
    id: "urgent",
    icon: "⚡",
    title: "Urgent requirement",
    text: "We will contact you as soon as possible",
  },
  {
    id: "not_urgent",
    icon: "📅",
    title: "Not so urgent",
    text: "We will contact you within 7 working days",
  },
  {
    id: "just_checking",
    icon: "🔍",
    title: "Just checking the site",
    text: "We will not contact you",
  },
];

const LEVELS = [
  { id: "Professional", icon: "🎓", text: "Trained & experienced" },
  { id: "Non-professional", icon: "🧰", text: "General workforce" },
];

const GENDERS = [
  { id: "Male", icon: BsGenderMale, hint: "Men only" },
  { id: "Female", icon: BsGenderFemale, hint: "Women only" },
  { id: "Any", icon: BsGenderAmbiguous, hint: "No preference" },
];

const TITLES: Record<string, string> = {
  services: "Which services do you need?",
  urgency: "How urgent is your requirement?",
  requirement: "Tell us about your requirement",
  contact: "Your contact details",
  company: "Company details",
  address: "Where do you need the service?",
  documents: "Upload documents",
  review: "Review your enquiry",
};

const SUBTITLES: Record<string, string> = {
  services: "Select one or more. You can change this later.",
  urgency: "This helps us decide how quickly to get back to you.",
  requirement: "Team size, start date and budget in one place.",
  contact: "Where should we reach you?",
  company: "Tell us who the service is for.",
  address: "The site where the team will be deployed.",
  documents: "Attach any files that help us understand your need.",
  review: "Check everything once, then send it to us.",
};

const MAX_FILES = 5;
const MAX_FILE_MB = 5;
const FILE_TYPES = ["application/pdf", "image/jpeg", "image/png"];

type TextKey =
  | "name"
  | "email"
  | "phone"
  | "altPhone"
  | "company"
  | "website"
  | "gst"
  | "companyEmail"
  | "address"
  | "country"
  | "state"
  | "city"
  | "pincode"
  | "landmark"
  | "note"
  | "startDate"
  | "budget";

type Form = Record<TextKey, string> & {
  services: string[];
  urgency: string;
  employees: number;
  level: string;
  gender: string;
  period: "Monthly" | "Yearly";
  files: File[];
};

const emailOk = (v: string) => /\S+@\S+\.\S+/.test(v);
const phoneOk = (v: string) => /^[6-9]\d{9}$/.test(v);
const pincodeOk = (v: string) => /^\d{6}$/.test(v);

// Local date (toISOString() is UTC and shows "yesterday" in India after midnight).
// Only call this inside an effect or event handler, never during render,
// otherwise the server and client markup can differ (hydration error).
const localToday = () => {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

const field =
  "w-full rounded-xl border-2 border-slate-200 bg-slate-50/70 px-4 py-3 text-slate-800 placeholder:text-slate-400 outline-none transition hover:border-slate-300 focus:border-[#0a1f5c] focus:bg-white focus:ring-4 focus:ring-amber-100";

const wrapper =
  "flex overflow-hidden rounded-xl border-2 border-slate-200 bg-slate-50/70 transition hover:border-slate-300 focus-within:border-[#0a1f5c] focus-within:bg-white focus-within:ring-4 focus-within:ring-amber-100";

const prefix =
  "flex items-center border-r-2 border-slate-200 bg-slate-100 px-4 font-semibold text-slate-600";

const Label = ({ children }: { children: React.ReactNode }) => (
  <span className="mb-2 block text-sm font-bold text-slate-800">
    {children}
  </span>
);

const Field = ({
  label,
  icon: Icon,
  className = "",
  children,
}: {
  label: string;
  icon?: IconType;
  className?: string;
  children: React.ReactNode;
}) => (
  <label className={`block ${className}`}>
    <Label>{label}</Label>
    <div
      className={`relative ${Icon ? "[&_input]:pl-11 [&_textarea]:pl-11" : ""}`}
    >
      {children}
      {Icon && (
        <Icon
          aria-hidden
          className="pointer-events-none absolute left-4 top-4 h-4 w-4 text-slate-400"
        />
      )}
    </div>
  </label>
);

const Option = ({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) => (
  <button
    type="button"
    aria-pressed={active}
    onClick={onClick}
    className={`rounded-2xl border-2 p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 ${
      active
        ? "border-[#0a1f5c] bg-[#0a1f5c] text-white shadow-lg shadow-blue-900/20"
        : "border-slate-200 bg-white hover:border-amber-400 hover:shadow-md"
    }`}
  >
    {children}
  </button>
);

const Phone = (props: React.InputHTMLAttributes<HTMLInputElement>) => (
  <div className={wrapper}>
    <span className={prefix}>+91</span>
    <input
      {...props}
      type="tel"
      inputMode="numeric"
      maxLength={10}
      className="w-full bg-transparent px-4 py-3 text-slate-800 outline-none placeholder:text-slate-400"
    />
  </div>
);

// Same pill button as the "Talk to Us" link, but as a submit button
const Cta = ({
  children,
  disabled,
}: {
  children: React.ReactNode;
  disabled?: boolean;
}) => (
  <button
    type="submit"
    disabled={disabled}
    className="group inline-flex h-12 items-center gap-3 rounded-full bg-[#0a1f5c] pl-7 pr-2 text-sm font-semibold text-white outline-none transition hover:bg-[#0d2a7a] focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-40"
  >
    {children}
    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-400 text-[#0a1f5c] transition-transform group-hover:rotate-45 motion-reduce:transition-none">
      <BsArrowUpRight className="h-4 w-4" />
    </span>
  </button>
);

const GenderPicker = ({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) => (
  <div
    role="radiogroup"
    aria-label="Preferred gender"
    className="grid grid-cols-3 gap-1.5 rounded-2xl bg-slate-100 p-1.5"
  >
    {GENDERS.map((g) => {
      const active = value === g.id;
      const Icon = g.icon;
      return (
        <button
          key={g.id}
          type="button"
          role="radio"
          aria-checked={active}
          onClick={() => onChange(g.id)}
          className={`flex flex-col items-center gap-1 rounded-xl px-3 py-3 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
            active
              ? "bg-white text-[#0a1f5c] shadow-md ring-2 ring-amber-400"
              : "text-slate-500 hover:bg-white/60"
          }`}
        >
          <Icon className={`h-6 w-6 ${active ? "text-amber-500" : ""}`} />
          <span className="text-sm font-bold">{g.id}</span>
          <span className="text-[11px] font-medium text-slate-400">
            {g.hint}
          </span>
        </button>
      );
    })}
  </div>
);

// Top banner: different background from the card body, holds back button,
// title, subtitle and the segmented progress bar.
const Banner = ({
  title,
  subtitle,
  step,
  total,
  onBack,
  done,
}: {
  title: string;
  subtitle: string;
  step: number;
  total: number;
  onBack?: () => void;
  done?: boolean;
}) => (
  <div className="relative isolate overflow-hidden bg-linear-to-br from-[#0a1f5c] via-[#10298a] to-[#1e40af] px-6 pb-7 pt-6 text-white sm:px-10">
    <div className="flex h-9 items-center justify-between">
      {onBack ? (
        <button
          type="button"
          onClick={onBack}
          className="group inline-flex h-9 items-center gap-2 rounded-full bg-white/15 pl-2 pr-4 text-sm font-semibold text-white ring-1 ring-white/25 backdrop-blur-sm transition hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-400 text-[#0a1f5c] transition-transform group-hover:-translate-x-0.5 motion-reduce:transition-none">
            <BsArrowLeft className="h-3.5 w-3.5" />
          </span>
          Back
        </button>
      ) : (
        <span />
      )}
      {!done && (
        <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold ring-1 ring-white/25">
          Step {step + 1} of {total}
        </span>
      )}
    </div>

    <h2 className="mt-5 text-2xl font-extrabold leading-tight sm:text-3xl">
      {title}
    </h2>
    <p className="mt-1.5 max-w-md text-sm text-blue-100 sm:text-base">
      {subtitle}
    </p>

    <div className="mt-6 flex gap-1.5" aria-hidden>
      {Array.from({ length: total }).map((_, i) => (
        <span
          key={i}
          className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${
            done || i <= step ? "bg-amber-400" : "bg-white/20"
          }`}
        />
      ))}
    </div>
  </div>
);

const formatSize = (b: number) =>
  b < 1024 * 1024
    ? `${Math.max(1, Math.round(b / 1024))} KB`
    : `${(b / 1024 / 1024).toFixed(1)} MB`;

const fmtDate = (v: string) =>
  v
    ? new Date(`${v}T00:00:00`).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "";

// Thumbnail for images, PDF tile for PDFs. Click opens the file in a new tab.
const FileCard = ({
  file,
  onRemove,
}: {
  file: File;
  onRemove?: () => void;
}) => {
  const [url, setUrl] = useState("");
  useEffect(() => {
    const u = URL.createObjectURL(file);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);
  const isImage = file.type.startsWith("image/");

  return (
    <div className="group relative overflow-hidden rounded-2xl border-2 border-slate-200 bg-white shadow-sm transition hover:border-amber-400 hover:shadow-md">
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        aria-label={`Preview ${file.name}`}
        className="relative block"
      >
        <div className="flex h-28 items-center justify-center bg-slate-100">
          {isImage && url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={url}
              alt={file.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex flex-col items-center gap-1 text-red-500">
              <BsFileEarmarkPdf className="h-9 w-9" />
              <span className="text-xs font-bold">PDF</span>
            </div>
          )}
        </div>
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center gap-1.5 bg-[#0a1f5c]/60 text-sm font-semibold text-white opacity-0 transition group-hover:opacity-100">
          <BsEye /> Preview
        </span>
      </a>
      <div className="px-3 py-2">
        <p className="truncate text-xs font-bold text-slate-800">{file.name}</p>
        <p className="text-[11px] text-slate-500">{formatSize(file.size)}</p>
      </div>
      {onRemove && (
        <button
          type="button"
          aria-label={`Remove ${file.name}`}
          onClick={onRemove}
          className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/95 text-slate-600 shadow transition hover:bg-red-500 hover:text-white"
        >
          <BsXLg className="h-3 w-3" />
        </button>
      )}
    </div>
  );
};

const EditBtn = ({
  onClick,
  dark,
}: {
  onClick: () => void;
  dark?: boolean;
}) => (
  <button
    type="button"
    onClick={onClick}
    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
      dark
        ? "bg-white/15 text-white ring-1 ring-white/25 hover:bg-white/25"
        : "border border-slate-200 bg-white text-slate-600 hover:border-[#0a1f5c] hover:text-[#0a1f5c]"
    }`}
  >
    <BsPencil className="h-3 w-3" />
    Edit
  </button>
);

const ReviewCard = ({
  icon: Icon,
  title,
  onEdit,
  plain,
  children,
}: {
  icon: IconType;
  title: string;
  onEdit: () => void;
  plain?: boolean;
  children: React.ReactNode;
}) => (
  <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
    <header className="flex items-center justify-between gap-3 border-b border-slate-100 bg-slate-50 px-4 py-3">
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0a1f5c] text-amber-400">
          <Icon className="h-4 w-4" />
        </span>
        <h3 className="font-bold text-[#0a1f5c]">{title}</h3>
      </div>
      <EditBtn onClick={onEdit} />
    </header>
    {plain ? (
      <div className="space-y-4 p-4 sm:p-5">{children}</div>
    ) : (
      <dl className="grid gap-x-6 gap-y-4 p-4 sm:grid-cols-2 sm:p-5">
        {children}
      </dl>
    )}
  </section>
);

const Row = ({
  k,
  v,
  wide,
}: {
  k: string;
  v?: string | number;
  wide?: boolean;
}) =>
  v === undefined || v === "" ? null : (
    <div className={wide ? "sm:col-span-2" : ""}>
      <dt className="text-xs font-semibold text-slate-500">{k}</dt>
      <dd className="mt-0.5 wrap-break-word text-sm font-semibold text-slate-900">
        {v}
      </dd>
    </div>
  );

const Stat = ({
  icon: Icon,
  label,
  value,
}: {
  icon: IconType;
  label: string;
  value: string | number;
}) => (
  <div className="rounded-xl bg-white/10 p-3 ring-1 ring-white/15">
    <Icon className="h-4 w-4 text-amber-400" />
    <div className="mt-2 wrap-break-word text-base font-extrabold leading-tight sm:text-lg">
      {value}
    </div>
    <div className="text-xs text-blue-100">{label}</div>
  </div>
);

// the service's icon from the API
const ServiceIcon = ({ src }: { src?: string }) =>
  src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" className="h-6 w-6 object-contain" />
  ) : (
    <BsBriefcase aria-hidden className="h-5 w-5 text-[#0a1f5c]" />
  );

// the service's vector image, falling back to its icon if missing or broken
const ServiceVector = ({
  vector,
  icon,
}: {
  vector?: string;
  icon?: string;
}) => {
  const [failed, setFailed] = useState(false);

  if (!vector || failed) {
    return (
      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white shadow-sm">
        <ServiceIcon src={icon} />
      </span>
    );
  }

  return (
    <span className="flex h-28 w-full items-center justify-center rounded-xl bg-white p-2 shadow-sm">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={vector}
        alt=""
        className="h-full w-full object-contain"
        onError={() => setFailed(true)}
      />
    </span>
  );
};

// field names match IServiceInquiry
const toFormData = (f: Form) => {
  const body = new FormData();
  f.services.forEach((id) => body.append("services", id));

  const values: Record<string, string> = {
    requirements: f.urgency as Urgency,
    qty: String(f.employees),
    startDate: f.startDate,
    typeOfWorkforce: f.level.toLowerCase(),
    gender: (f.gender || "any").toLowerCase(),
    budget: f.budget,
    budgetType: f.period.toLowerCase(),
    fullName: f.name,
    email: f.email,
    mobile: f.phone,
    alternateMobile: f.altPhone,
    companyName: f.company,
    companyWeb: f.website,
    companyEmail: f.companyEmail,
    companyGST: f.gst,
    companyAddress: f.address,
    country: f.country,
    state: f.state,
    city: f.city,
    pincode: f.pincode,
    landmark: f.landmark,
    note: f.note,
  };

  // empty optional fields are not sent
  Object.entries(values).forEach(([name, value]) => {
    if (value.trim()) body.append(name, value.trim());
  });

  f.files.forEach((file) => body.append("documents", file));
  return body;
};

const STATES = [
  "Maharashtra",
  "Karnataka",
  "Tamil Nadu",
  "Telangana",
  "Gujarat",
  "Delhi",
  "Uttar Pradesh",
  "Rajasthan",
  "West Bengal",
  "Kerala",
  "Goa",
  "Madhya Pradesh",
  "Punjab",
  "Haryana",
];

const EnquiryForm = () => {
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [fileError, setFileError] = useState("");
  // Empty on the server and on the first client render so the markup matches.
  // The real local date is filled in after mount.
  const [today, setToday] = useState("");
  const [form, setForm] = useState<Form>({
    name: "",
    email: "",
    phone: "",
    altPhone: "",
    company: "",
    website: "",
    gst: "",
    companyEmail: "",
    address: "",
    country: "India",
    state: "",
    city: "",
    pincode: "",
    landmark: "",
    note: "",
    startDate: "",
    budget: "",
    services: [],
    urgency: "",
    employees: 1,
    level: "",
    gender: "",
    period: "Monthly",
    files: [],
  });

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setToday(localToday());
  }, []);

  // `today` is set only after mount, so server and first client render match
  const { data = [], isLoading, isError } = useGetServicesQuery();
  const services = today ? data : [];
  const loadingServices = !today || isLoading;
  const selected = services.filter((s) => form.services.includes(s._id));

  const [createInquiry, { isLoading: sending, error, reset }] =
    useCreateServiceInquiryMutation();
  const errorText = error
    ? ((("data" in error && error.data) as { message?: string } | undefined)
        ?.message ?? "Could not send your enquiry. Please try again.")
    : "";

  const set = <K extends keyof Form>(k: K, v: Form[K]) =>
    setForm((f) => ({ ...f, [k]: v }));
  const bind = (k: TextKey) => ({
    value: form[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      set(k, e.target.value),
  });

  const needsGender = selected.some((s) => GENDER_REQUIRED.test(s.title));
  const steps = [
    "services",
    "urgency",
    "requirement",
    "contact",
    "company",
    "address",
    "documents",
    "review",
  ];
  const key = steps[step];
  const browsingOnly = form.urgency === "just_checking";
  const isLast = step === steps.length - 1;

  const valid = (
    {
      services: form.services.length > 0,
      urgency: !!form.urgency,
      requirement:
        !!form.level &&
        (!needsGender || !!form.gender) &&
        !!form.startDate &&
        Number(form.budget) > 0,
      contact:
        !!form.name.trim() &&
        emailOk(form.email) &&
        phoneOk(form.phone) &&
        (!form.altPhone || phoneOk(form.altPhone)),
      company:
        !!form.company.trim() &&
        (!form.companyEmail || emailOk(form.companyEmail)),
      address:
        !!(
          form.address.trim() &&
          form.country.trim() &&
          form.state.trim() &&
          form.city.trim()
        ) && pincodeOk(form.pincode),
      documents: true,
      review: true,
    } as Record<string, boolean>
  )[key];

  const next = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!valid || sending) return;
    if (!isLast) {
      setStep(step + 1);
      return;
    }
    try {
      await createInquiry(toFormData(form)).unwrap();
      setDone(true);
    } catch {
      // the message is shown from `error`, and the form stays filled
    }
  };

  const pickUrgency = (id: string) => {
    set("urgency", id);
    if (id === "just_checking")
      setDone(true); // they asked not to be contacted
    else setStep(step + 1);
  };

  const toggle = (id: string) =>
    set(
      "services",
      form.services.includes(id)
        ? form.services.filter((s) => s !== id)
        : [...form.services, id],
    );

  const addFiles = (input: HTMLInputElement) => {
    const picked = Array.from(input.files ?? []);
    input.value = ""; // lets the same file be picked again after removing it
    let error = "";
    const accepted = picked.filter((f) => {
      if (!FILE_TYPES.includes(f.type)) {
        error = `${f.name}: only PDF, JPG or PNG files are allowed.`;
        return false;
      }
      if (f.size > MAX_FILE_MB * 1024 * 1024) {
        error = `${f.name}: file is larger than ${MAX_FILE_MB} MB.`;
        return false;
      }
      if (form.files.some((x) => x.name === f.name && x.size === f.size)) {
        return false;
      }
      return true;
    });
    const merged = [...form.files, ...accepted];
    if (merged.length > MAX_FILES)
      error = `You can upload up to ${MAX_FILES} files.`;
    setFileError(error);
    set("files", merged.slice(0, MAX_FILES));
  };

  const goTo = (k: string) => {
    reset(); // clear an old submit error
    setStep(steps.indexOf(k));
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10 text-slate-700 antialiased">
      <div
        className={`w-full overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-xl shadow-slate-200/70 transition-[max-width] duration-300 ${
          key === "urgency" && !done ? "max-w-4xl" : "max-w-2xl"
        }`}
      >
        {done ? (
          <>
            <Banner
              done
              step={step}
              total={steps.length}
              title={browsingOnly ? "No problem!" : "Enquiry received"}
              subtitle={
                browsingOnly
                  ? "Take your time. We won't contact you."
                  : "Our team will take it from here."
              }
            />
            <div className="p-10 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-50 text-2xl text-green-600">
                ✓
              </div>
              {browsingOnly ? (
                <p className="mt-4 text-slate-500">
                  Come back whenever you are ready.
                </p>
              ) : (
                <>
                  <h2 className="mt-5 text-2xl font-bold text-[#0a1f5c]">
                    Thanks, {form.name.split(" ")[0]}!
                  </h2>
                  <p className="mt-2 text-slate-500">
                    We&apos;ve received your enquiry.{" "}
                    {URGENCY.find((u) => u.id === form.urgency)?.text}.
                  </p>
                </>
              )}
            </div>
          </>
        ) : (
          <>
            <Banner
              step={step}
              total={steps.length}
              title={TITLES[key]}
              subtitle={SUBTITLES[key]}
              onBack={
                step > 0
                  ? () => {
                      reset();
                      setStep(step - 1);
                    }
                  : undefined
              }
            />

            <form onSubmit={next} noValidate className="p-6 sm:p-10">
              {key === "services" && (
                <>
                  {loadingServices ? (
                    <p className="text-center text-sm text-slate-500">
                      Loading services...
                    </p>
                  ) : services.length === 0 ? (
                    <p
                      role="alert"
                      className="text-center text-sm text-red-600"
                    >
                      {isError
                        ? "Unable to load services. Please try again later."
                        : "No services available."}
                    </p>
                  ) : (
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                      {services.map((s) => (
                        <Option
                          key={s._id}
                          active={form.services.includes(s._id)}
                          onClick={() => toggle(s._id)}
                        >
                          <ServiceVector vector={s.vectorImg} icon={s.icon} />
                          <div className="mt-2 text-sm font-semibold">
                            {s.title}
                          </div>
                        </Option>
                      ))}
                    </div>
                  )}
                </>
              )}

              {key === "urgency" && (
                <div className="grid gap-4 sm:grid-cols-3">
                  {URGENCY.map((u) => {
                    const active = form.urgency === u.id;
                    return (
                      <Option
                        key={u.id}
                        active={active}
                        onClick={() => pickUrgency(u.id)}
                      >
                        <div className="flex h-full flex-col gap-4 sm:min-h-48">
                          <span
                            className={`flex h-12 w-12 items-center justify-center rounded-2xl text-2xl ${
                              active ? "bg-white/15" : "bg-amber-100"
                            }`}
                          >
                            {u.icon}
                          </span>
                          <div>
                            <div className="text-lg font-bold">{u.title}</div>
                            <div className="mt-1 text-sm opacity-70">
                              {u.text}
                            </div>
                          </div>
                        </div>
                      </Option>
                    );
                  })}
                </div>
              )}

              {key === "requirement" && (
                <div className="space-y-6">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <Label>How many people do you need?</Label>
                      <div className="flex items-center justify-between rounded-xl border-2 border-slate-200 bg-slate-50/70 p-1.5">
                        <button
                          type="button"
                          aria-label="Decrease number of people"
                          onClick={() =>
                            set("employees", Math.max(1, form.employees - 1))
                          }
                          className="h-9 w-9 rounded-lg bg-white text-xl shadow-sm transition hover:bg-amber-100"
                        >
                          −
                        </button>
                        <span className="text-lg font-bold text-[#0a1f5c]">
                          {form.employees}
                        </span>
                        <button
                          type="button"
                          aria-label="Increase number of people"
                          onClick={() => set("employees", form.employees + 1)}
                          className="h-9 w-9 rounded-lg bg-white text-xl shadow-sm transition hover:bg-amber-100"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <Field label="Start date" icon={BsCalendar3}>
                      <input
                        type="date"
                        min={today || undefined}
                        className={field}
                        {...bind("startDate")}
                      />
                    </Field>
                  </div>

                  <div>
                    <Label>Type of workforce</Label>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {LEVELS.map((l) => (
                        <Option
                          key={l.id}
                          active={form.level === l.id}
                          onClick={() => set("level", l.id)}
                        >
                          <div className="flex items-center gap-3">
                            <span className="text-2xl">{l.icon}</span>
                            <div>
                              <div className="font-semibold">{l.id}</div>
                              <div className="text-xs opacity-70">{l.text}</div>
                            </div>
                          </div>
                        </Option>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label>
                      Preferred gender{needsGender ? "" : " (optional)"}
                    </Label>
                    <GenderPicker
                      value={form.gender}
                      onChange={(v) => set("gender", v)}
                    />
                  </div>

                  <div>
                    <Label>Budget</Label>
                    <div className="flex gap-3">
                      <div className={`flex-1 ${wrapper}`}>
                        <span className={prefix}>₹</span>
                        <input
                          type="number"
                          min={0}
                          placeholder="Amount"
                          className="w-full bg-transparent px-4 py-3 text-slate-800 outline-none placeholder:text-slate-400"
                          {...bind("budget")}
                        />
                      </div>
                      <div className="flex rounded-xl bg-slate-100 p-1">
                        {(["Monthly", "Yearly"] as const).map((p) => (
                          <button
                            key={p}
                            type="button"
                            aria-pressed={form.period === p}
                            onClick={() => set("period", p)}
                            className={`rounded-lg px-4 text-sm font-semibold transition ${form.period === p ? "bg-white text-[#0a1f5c] shadow" : "text-slate-500"}`}
                          >
                            {p}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {key === "contact" && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    label="Full name"
                    icon={BsPerson}
                    className="sm:col-span-2"
                  >
                    <input
                      className={field}
                      placeholder="John Doe"
                      {...bind("name")}
                    />
                  </Field>
                  <Field
                    label="Email address"
                    icon={BsEnvelope}
                    className="sm:col-span-2"
                  >
                    <input
                      type="email"
                      className={field}
                      placeholder="you@example.com"
                      {...bind("email")}
                    />
                  </Field>
                  <Field label="Mobile number">
                    <Phone
                      placeholder="10-digit number"
                      value={form.phone}
                      onChange={(e) =>
                        set("phone", e.target.value.replace(/\D/g, ""))
                      }
                    />
                  </Field>
                  <Field label="Alternate number (optional)">
                    <Phone
                      placeholder="10-digit number"
                      value={form.altPhone}
                      onChange={(e) =>
                        set("altPhone", e.target.value.replace(/\D/g, ""))
                      }
                    />
                  </Field>
                </div>
              )}

              {key === "company" && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    label="Company name"
                    icon={BsBuilding}
                    className="sm:col-span-2"
                  >
                    <input
                      className={field}
                      placeholder="Acme Pvt. Ltd."
                      {...bind("company")}
                    />
                  </Field>
                  <Field label="Company website (optional)" icon={BsGlobe2}>
                    <input
                      type="url"
                      className={field}
                      placeholder="https://acme.com"
                      {...bind("website")}
                    />
                  </Field>
                  <Field label="Company email (optional)" icon={BsEnvelope}>
                    <input
                      type="email"
                      className={field}
                      placeholder="hello@acme.com"
                      {...bind("companyEmail")}
                    />
                  </Field>
                  <Field
                    label="GST number (optional)"
                    className="sm:col-span-2"
                  >
                    <input
                      className={field}
                      maxLength={15}
                      placeholder="15-character GSTIN"
                      value={form.gst}
                      onChange={(e) => set("gst", e.target.value.toUpperCase())}
                    />
                  </Field>
                </div>
              )}

              {key === "address" && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    label="Company address"
                    icon={BsGeoAlt}
                    className="sm:col-span-2"
                  >
                    <textarea
                      rows={2}
                      className={field}
                      placeholder="Building, street, area"
                      {...bind("address")}
                    />
                  </Field>
                  <Field label="Country">
                    <input className={field} {...bind("country")} />
                  </Field>
                  <Field label="State">
                    <input
                      className={field}
                      list="states"
                      placeholder="Select or type"
                      {...bind("state")}
                    />
                    <datalist id="states">
                      {STATES.map((s) => (
                        <option key={s} value={s} />
                      ))}
                    </datalist>
                  </Field>
                  <Field label="City" icon={BsPinMap}>
                    <input className={field} {...bind("city")} />
                  </Field>
                  <Field label="Pincode">
                    <input
                      className={field}
                      inputMode="numeric"
                      maxLength={6}
                      placeholder="6-digit pincode"
                      value={form.pincode}
                      onChange={(e) =>
                        set("pincode", e.target.value.replace(/\D/g, ""))
                      }
                    />
                  </Field>
                  <Field
                    label="Landmark (optional)"
                    icon={BsSignpost}
                    className="sm:col-span-2"
                  >
                    <input
                      className={field}
                      placeholder="Near metro station, mall, etc."
                      {...bind("landmark")}
                    />
                  </Field>
                </div>
              )}

              {key === "documents" && (
                <div className="space-y-4">
                  <label className="block cursor-pointer rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/60 p-8 text-center transition hover:border-amber-400 hover:bg-amber-50/40">
                    <div className="text-3xl">📎</div>
                    <p className="mt-2 font-bold text-[#0a1f5c]">
                      Click to upload files
                    </p>
                    <p className="text-xs text-slate-500">
                      PDF, JPG or PNG, up to {MAX_FILES} files, {MAX_FILE_MB} MB
                      each. Optional.
                    </p>
                    <input
                      type="file"
                      multiple
                      accept=".pdf,.jpg,.jpeg,.png"
                      className="hidden"
                      onChange={(e) => addFiles(e.target)}
                    />
                  </label>
                  {fileError && (
                    <p role="alert" className="text-sm text-red-600">
                      {fileError}
                    </p>
                  )}
                  {form.files.length > 0 && (
                    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                      {form.files.map((f, i) => (
                        <li key={`${f.name}-${f.size}`}>
                          <FileCard
                            file={f}
                            onRemove={() => {
                              setFileError("");
                              set(
                                "files",
                                form.files.filter((_, j) => j !== i),
                              );
                            }}
                          />
                        </li>
                      ))}
                    </ul>
                  )}
                  <Field label="Anything else we should know? (optional)">
                    <textarea rows={3} className={field} {...bind("note")} />
                  </Field>
                </div>
              )}

              {key === "review" && (
                <div className="space-y-4">
                  <section className="rounded-2xl bg-linear-to-br from-[#0a1f5c] to-[#1e40af] p-5 text-white shadow-lg shadow-blue-900/20">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-blue-100">
                          You are enquiring for
                        </p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {selected.map((s) => (
                            <span
                              key={s._id}
                              className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-sm font-bold text-[#0a1f5c]"
                            >
                              <ServiceIcon src={s.icon} />
                              {s.title}
                            </span>
                          ))}
                        </div>
                      </div>
                      <EditBtn dark onClick={() => goTo("services")} />
                    </div>

                    <div className="mt-5 grid grid-cols-3 gap-3">
                      <Stat
                        icon={BsPeople}
                        label="People"
                        value={form.employees}
                      />
                      <Stat
                        icon={BsCalendar3}
                        label="Start date"
                        value={fmtDate(form.startDate)}
                      />
                      <Stat
                        icon={BsWallet2}
                        label={
                          form.period === "Monthly" ? "Per month" : "Per year"
                        }
                        value={`₹${Number(form.budget).toLocaleString("en-IN")}`}
                      />
                    </div>

                    <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-amber-400 px-3 py-1 text-xs font-bold text-[#0a1f5c]">
                      <span>
                        {URGENCY.find((u) => u.id === form.urgency)?.icon}
                      </span>
                      {URGENCY.find((u) => u.id === form.urgency)?.title}
                    </p>
                  </section>

                  <ReviewCard
                    icon={BsBriefcase}
                    title="Requirement"
                    onEdit={() => goTo("requirement")}
                  >
                    <Row k="Type of workforce" v={form.level} />
                    <Row k="Preferred gender" v={form.gender} />
                  </ReviewCard>

                  <ReviewCard
                    icon={BsPerson}
                    title="Contact"
                    onEdit={() => goTo("contact")}
                  >
                    <Row k="Name" v={form.name} />
                    <Row k="Email" v={form.email} />
                    <Row k="Mobile" v={`+91 ${form.phone}`} />
                    <Row
                      k="Alternate number"
                      v={form.altPhone ? `+91 ${form.altPhone}` : ""}
                    />
                  </ReviewCard>

                  <ReviewCard
                    icon={BsBuilding}
                    title="Company"
                    onEdit={() => goTo("company")}
                  >
                    <Row k="Company" v={form.company} />
                    <Row k="Website" v={form.website} />
                    <Row k="Company email" v={form.companyEmail} />
                    <Row k="GST number" v={form.gst} />
                  </ReviewCard>

                  <ReviewCard
                    icon={BsGeoAlt}
                    title="Service location"
                    onEdit={() => goTo("address")}
                  >
                    <Row k="Address" wide v={form.address} />
                    <Row k="City, state" v={`${form.city}, ${form.state}`} />
                    <Row k="Pincode" v={form.pincode} />
                    <Row k="Country" v={form.country} />
                    <Row k="Landmark" v={form.landmark} />
                  </ReviewCard>

                  <ReviewCard
                    plain
                    icon={BsPaperclip}
                    title="Documents and notes"
                    onEdit={() => goTo("documents")}
                  >
                    {form.files.length > 0 ? (
                      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                        {form.files.map((f) => (
                          <li key={`${f.name}-${f.size}`}>
                            <FileCard file={f} />
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm text-slate-500">
                        No files attached.
                      </p>
                    )}
                    {form.note.trim() && (
                      <div>
                        <p className="text-xs font-semibold text-slate-500">
                          Note
                        </p>
                        <p className="mt-0.5 whitespace-pre-wrap text-sm font-semibold text-slate-900">
                          {form.note}
                        </p>
                      </div>
                    )}
                  </ReviewCard>
                </div>
              )}

              {key !== "urgency" && (
                <div className="mt-8 flex flex-col items-center gap-3">
                  {isLast && errorText && (
                    <p role="alert" className="text-sm text-red-600">
                      {errorText}
                    </p>
                  )}
                  <Cta disabled={!valid || sending}>
                    {sending
                      ? "Sending..."
                      : isLast
                        ? "Submit enquiry"
                        : "Continue"}
                  </Cta>
                  {isLast && (
                    <p className="text-xs text-slate-400">
                      By submitting, I accept the terms of use and privacy
                      policy.
                    </p>
                  )}
                </div>
              )}
            </form>
          </>
        )}
      </div>
    </div>
  );
};

export default EnquiryForm;
