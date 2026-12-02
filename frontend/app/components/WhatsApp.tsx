"use client";

import { useEffect, useState } from "react";
import { FaPhoneAlt, FaWhatsapp } from "react-icons/fa";
import { useGetSettingsQuery } from "@/store/settingApi";

const MESSAGE = "Hello, I would like to know more about your services.";

// accepts a number ("+91 98765 43210") or a full WhatsApp link
const whatsAppHref = (value: string) => {
  if (/^https?:\/\//i.test(value)) return value;

  let phone = value.replace(/\D/g, "");
  if (!phone) return "";
  if (phone.length === 10) phone = `91${phone}`; // add India country code

  return `https://wa.me/${phone}?text=${encodeURIComponent(MESSAGE)}`;
};

// keeps digits and a leading "+", so spaces or dashes don't break the call link
const telHref = (value: string) => {
  const phone = value.replace(/[^\d+]/g, "");
  return phone ? `tel:${phone}` : "";
};

const tooltipClass =
  "pointer-events-none -translate-x-2 rounded-lg border border-white/10 bg-[#101b17] px-4 py-2 text-xs font-semibold tracking-wide text-white opacity-0 shadow-xl transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100";

const buttonClass =
  "relative grid h-14 w-14 place-items-center rounded-full text-white transition-all duration-300 group-hover:scale-110 sm:h-16 sm:w-16";

const FloatingContact = () => {
  // use API data only after mount, so server and first client render match
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const { data: settings } = useGetSettingsQuery();

  const whatsapp = mounted
    ? whatsAppHref(settings?.whatsApp?.trim() ?? "")
    : "";
  const call = mounted ? telHref(settings?.mobileNo?.trim() ?? "") : "";

  // no numbers from the API: show no buttons
  if (!whatsapp && !call) return null;

  return (
    <>
      <div className="fixed bottom-6 right-5 z-9999 flex flex-col items-end gap-4 sm:bottom-8 sm:right-8">
        {/* Call button (no animation) */}
        {call && (
          <a
            href={call}
            aria-label="Call us"
            className="group flex items-center gap-3"
          >
            <span className={tooltipClass}>Call us</span>

            <span
              className={`${buttonClass} bg-[#0b3fc7] shadow-[0_8px_30px_rgba(11,63,199,0.4)] group-hover:bg-[#0a35a8]`}
            >
              <FaPhoneAlt className="relative z-10 text-2xl sm:text-3xl" />
            </span>
          </a>
        )}

        {/* WhatsApp button (entrance + pulse animation) */}
        {whatsapp && (
          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat with us on WhatsApp"
            className="whatsapp-float group flex items-center gap-3"
          >
            <span className={tooltipClass}>Chat with us</span>

            <span
              className={`${buttonClass} bg-[#25D366] shadow-[0_8px_30px_rgba(37,211,102,0.4)] group-hover:bg-[#20bd5a]`}
            >
              {/* Pulse Ring */}
              <span className="absolute inset-0 animate-ping rounded-full border-2 border-[#25D366] opacity-30" />

              <FaWhatsapp className="relative z-10 text-3xl sm:text-4xl" />
            </span>
          </a>
        )}
      </div>

      <style jsx>{`
        :global(.whatsapp-float) {
          animation: whatsappEnter 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) both;
        }

        @keyframes whatsappEnter {
          from {
            opacity: 0;
            transform: translate(40px, 20px) scale(0.7);
          }
          to {
            opacity: 1;
            transform: translate(0, 0) scale(1);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          :global(.whatsapp-float) {
            animation: none;
          }
        }
      `}</style>
    </>
  );
};

export default FloatingContact;
