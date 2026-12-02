"use client";

import { useCreateContactMutation } from "@/store/contactApi";
import { useGetSettingsQuery } from "@/store/settingApi";
import { useEffect } from "react";
import {
  BsArrowUpRight,
  BsCheckLg,
  BsClock,
  BsEnvelope,
  BsGeoAlt,
  BsTelephone,
  BsX,
} from "react-icons/bs";

const field =
  "w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#0a1f5c] focus:ring-2 focus:ring-[#0a1f5c]/15";

const cardCls =
  "flex items-center gap-4 rounded-3xl bg-white/90 p-4 shadow-sm ring-1 ring-slate-200 backdrop-blur transition duration-300";

const Contact = () => {
  const { data: settings, isLoading: loadingInfo } = useGetSettingsQuery();
  const [
    createContact,
    { isLoading: sending, isSuccess, isError, error, reset },
  ] = useCreateContactMutation();

  // auto-close the success pop-up after 5s, and close it with Escape
  useEffect(() => {
    if (!isSuccess) return;
    const t = setTimeout(reset, 5000);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && reset();
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [isSuccess, reset]);

  /* ---------- left side: info from settings ---------- */
  const address = settings?.address;
  const info = [
    {
      icon: BsEnvelope,
      label: "Email us",
      value: settings?.mail,
      href: settings?.mail && `mailto:${settings.mail}`,
    },
    {
      icon: BsTelephone,
      label: "Call us",
      value: settings?.mobileNo,
      href: settings?.mobileNo && `tel:${settings.mobileNo.replace(/\s/g, "")}`,
    },
    {
      icon: BsGeoAlt,
      label: "Visit us",
      value: address,
      href:
        address && `https://maps.google.com/?q=${encodeURIComponent(address)}`,
    },
    {
      icon: BsClock,
      label: "Working hours",
      value: settings?.workingHrs,
      href: undefined,
    },
  ].filter((i) => i.value);

  const showInfo = loadingInfo || info.length > 0;

  /* ---------- right side: submit ---------- */
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget; // keep a reference, it is null after await
    const data = new FormData(form);

    try {
      await createContact({
        fullName: String(data.get("name")),
        emailAddress: String(data.get("email")),
        phone: String(data.get("mobile")),
        message: String(data.get("message")),
        companyName: "",
        productOfInterest: "",
        requiredQty: "",
      }).unwrap();

      form.reset();
    } catch {
      /* error message is shown below via isError */
    }
  };

  const errorMessage =
    (error as { data?: { message?: string } } | undefined)?.data?.message ??
    "Something went wrong. Please try again.";

  return (
    <section className="bg-linear-to-br from-white via-indigo-50 to-amber-50 px-4 py-20 sm:px-8">
      {/* keyframes for the success pop-up */}
      <style>{`
        @keyframes contact-fade { from { opacity: 0 } to { opacity: 1 } }
        @keyframes contact-pop {
          from { opacity: 0; transform: translateY(16px) scale(.94) }
          to { opacity: 1; transform: translateY(0) scale(1) }
        }
        @keyframes contact-bar { from { width: 100% } to { width: 0% } }
      `}</style>

      <div className="mx-auto max-w-2xl text-center">
        <p className="inline-flex items-center gap-3 text-xs font-semibold text-slate-800 sm:text-sm">
          <span className="h-0.5 w-8 rounded-full bg-amber-400" />
          Contact us
          <span className="h-0.5 w-8 rounded-full bg-amber-400" />
        </p>
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-3xl">
          Have a question or a project in mind? Send us a message.
        </h1>
      </div>

      <div className="mx-auto mt-12 grid max-w-6xl gap-6 lg:grid-cols-5">
        {/* Info cards */}
        {showInfo && (
          <div
            className="grid gap-4 sm:grid-cols-2 lg:col-span-2 lg:grid-cols-1"
            aria-busy={loadingInfo}
          >
            {loadingInfo
              ? Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className={`${cardCls} animate-pulse`}>
                    <span className="h-11 w-11 shrink-0 rounded-full bg-slate-200" />
                    <span className="flex-1 space-y-2">
                      <span className="block h-3 w-20 rounded bg-slate-200" />
                      <span className="block h-4 w-3/4 rounded bg-slate-200" />
                    </span>
                  </div>
                ))
              : info.map(({ icon: Icon, label, value, href }) => {
                  const content = (
                    <>
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0a1f5c] text-amber-400">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-xs font-medium text-slate-500">
                          {label}
                        </span>
                        <span className="block wrap-break-word text-sm font-semibold text-slate-900">
                          {value}
                        </span>
                      </span>
                    </>
                  );

                  return href ? (
                    <a
                      key={label}
                      href={href}
                      className={`${cardCls} outline-none hover:-translate-y-1 hover:shadow-xl hover:ring-[#0a1f5c]/20 focus-visible:ring-2 focus-visible:ring-blue-500`}
                    >
                      {content}
                    </a>
                  ) : (
                    <div key={label} className={cardCls}>
                      {content}
                    </div>
                  );
                })}
          </div>
        )}

        {/* Form */}
        <form
          onSubmit={handleSubmit}
          className={`rounded-3xl bg-white/90 p-6 shadow-sm ring-1 ring-slate-200 backdrop-blur sm:p-8 ${
            showInfo ? "lg:col-span-3" : "lg:col-span-5"
          }`}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="name"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Your name
              </label>
              <input
                id="name"
                name="name"
                required
                placeholder="Rahul Sharma"
                className={field}
              />
            </div>
            <div>
              <label
                htmlFor="mobile"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Mobile number
              </label>
              <input
                id="mobile"
                name="mobile"
                type="tel"
                inputMode="tel"
                required
                pattern="[+0-9\s\-]{10,15}"
                title="Enter a valid mobile number, for example +91 98765 43210"
                placeholder="+91 98765 43210"
                className={field}
              />
            </div>
            <div className="sm:col-span-2">
              <label
                htmlFor="email"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Your email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                placeholder="rahul@example.com"
                className={field}
              />
            </div>
          </div>

          <div className="mt-4">
            <label
              htmlFor="message"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Message
            </label>
            <textarea
              id="message"
              name="message"
              rows={6}
              required
              placeholder="Tell us how we can help"
              className={`${field} resize-none`}
            />
          </div>

          <button
            type="submit"
            disabled={sending}
            className="group/btn mt-6 inline-flex h-12 items-center gap-3 rounded-full bg-[#0a1f5c] pl-7 pr-2 text-sm font-semibold text-white outline-none transition hover:bg-[#0d2a7a] focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {sending ? "Sending…" : "Send message"}
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-400 text-[#0a1f5c] transition-transform group-hover/btn:rotate-45 motion-reduce:transition-none">
              <BsArrowUpRight className="h-4 w-4" />
            </span>
          </button>

          {/* error stays inline */}
          <div role="alert" className="mt-3 min-h-5 text-sm font-medium">
            {isError && <p className="text-red-600">{errorMessage}</p>}
          </div>
        </form>
      </div>

      {/* ---------- success pop-up (centered) ---------- */}
      {isSuccess && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
          style={{ animation: "contact-fade .25s ease-out" }}
          onClick={reset}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="contact-success-title"
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-sm overflow-hidden rounded-3xl bg-white p-8 text-center shadow-2xl shadow-blue-950/30"
            style={{ animation: "contact-pop .35s cubic-bezier(.2,.9,.3,1.2)" }}
          >
            <button
              type="button"
              onClick={reset}
              aria-label="Close"
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full text-slate-400 outline-none transition hover:bg-slate-100 hover:text-slate-700 focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <BsX className="h-6 w-6" />
            </button>

            {/* animated check badge */}
            <div className="relative mx-auto flex h-20 w-20 items-center justify-center">
              <span className="absolute inset-0 animate-ping rounded-full bg-emerald-400/30 motion-reduce:animate-none" />
              <span className="relative flex h-20 w-20 items-center justify-center rounded-full bg-linear-to-br from-emerald-400 to-emerald-600 text-white shadow-lg shadow-emerald-500/30">
                <BsCheckLg className="h-8 w-8" />
              </span>
            </div>

            <h3
              id="contact-success-title"
              className="mt-6 text-2xl font-extrabold tracking-tight text-[#0a1f5c]"
            >
              Message sent!
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              Thank you for reaching out. Our team will get back to you very
              soon.
            </p>

            <button
              type="button"
              onClick={reset}
              className="mt-6 inline-flex h-11 items-center justify-center rounded-full bg-[#0a1f5c] px-8 text-sm font-semibold text-white outline-none transition hover:bg-[#0d2a7a] focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
            >
              Done
            </button>

            {/* auto-close countdown bar */}
            <span
              aria-hidden
              className="absolute bottom-0 left-0 h-1 bg-amber-400"
              style={{ animation: "contact-bar 5s linear forwards" }}
            />
          </div>
        </div>
      )}
    </section>
  );
};

export default Contact;
