"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

import venkatLogo from "../../public/venkatLogo.jpg";
import iso from "../../public/isoLogo.avif";
import msme from "../../public/msme.png";

const organizationLogos = [
  {
    src: venkatLogo,
    alt: "Venkat's Time logo",
    className: "h-16 w-28",
  },
  {
    src: iso,
    alt: "ISO certified company",
    className: "h-16 w-20",
  },
  {
    src: msme,
    alt: "MSME logo",
    className: "h-16 w-20",
  },
];

export default function Footer() {
  const [showTopButton, setShowTopButton] = useState(false);

  useEffect(() => {
    function handleScroll() {
      setShowTopButton(window.scrollY > 300);
    }

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  function scrollToTop() {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  const [year, setYear] = useState<number | null>(null);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return (
    <>
      <footer className="relative overflow-hidden bg-[#351413] text-[#fff8f0]">
        {/* Subtle decorative background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-28 h-80 w-80 rounded-full border border-white/[0.06]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full border border-white/[0.06]"
        />

        <div className="relative mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16 lg:px-10">
          <div className="grid gap-12 md:grid-cols-2 md:gap-16">
            {/* Contact */}
            <section>
              <div className="mb-5 flex items-center gap-3">
                <span className="h-px w-8 bg-[#d9a18e]" />
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#e8b8a8]">
                  For more details, contact
                </p>
              </div>

              <h2 className="font-serif text-3xl font-semibold leading-tight sm:text-4xl">
                Dr. K. Venkat Satish
              </h2>

              <div className="mt-7 space-y-4">
                <a
                  href="tel:9912878008"
                  className="group flex w-fit items-center gap-4 text-sm text-[#f1dfd5] transition hover:text-white"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] transition group-hover:border-[#d9a18e]/50 group-hover:bg-white/10">
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      className="h-5 w-5"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M5 4h3l2 5-2 1.5a14 14 0 0 0 5.5 5.5L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-1Z"
                      />
                    </svg>
                  </span>

                  <span>
                    <span className="block text-xs text-[#c7a99c]">Phone</span>
                    <span className="mt-1 block font-medium tracking-wide">
                      9912878008
                    </span>
                  </span>
                </a>

                <a
                  href="mailto:venkatstime72@gmail.com"
                  className="group flex w-fit items-center gap-4 text-sm text-[#f1dfd5] transition hover:text-white"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] transition group-hover:border-[#d9a18e]/50 group-hover:bg-white/10">
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      className="h-5 w-5"
                    >
                      <rect x="3" y="5" width="18" height="14" rx="2" />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="m4 7 8 6 8-6"
                      />
                    </svg>
                  </span>

                  <span>
                    <span className="block text-xs text-[#c7a99c]">Email</span>
                    <span className="mt-1 block break-all font-medium">
                      venkatstime72@gmail.com
                    </span>
                  </span>
                </a>
              </div>
            </section>

            {/* Organization */}
            <section>
              <div className="mb-5 flex items-center gap-3">
                <span className="h-px w-8 bg-[#d9a18e]" />
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#e8b8a8]">
                  Organized by
                </p>
              </div>

              <h2 className="text-2xl font-bold tracking-[0.12em] sm:text-3xl">
                VENKAT&apos;S TIME
              </h2>

              <p className="mt-2 font-serif text-lg italic text-[#e8b8a8]">
                An Academy of Excellence
              </p>

              <p className="mt-4 max-w-md text-sm leading-6 text-[#e6d2c8]">
                An ISO &amp; MSME certified company
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                {organizationLogos.map((logo) => (
                  <div
                    key={logo.alt}
                    className="flex h-[76px] items-center justify-center rounded-xl border border-white/10 bg-white p-3 transition hover:-translate-y-0.5 hover:shadow-lg"
                  >
                    <Image
                      src={logo.src}
                      alt={logo.alt}
                      width={160}
                      height={80}
                      className={`${logo.className} max-w-full object-contain`}
                    />
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="relative border-t border-white/10 bg-black/10">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-5 py-5 text-center sm:px-8 md:flex-row md:text-left lg:px-10">
            <p className="text-xs leading-5 text-[#cdb5aa]">
              © {year ?? ""} VENKAT&apos;S TIME. All rights reserved.
            </p>

            <p className="text-xs text-[#cdb5aa]">
              Design and developed by{" "}
              <a
                href="https://vignoraedge.classwalla.com/index.php"
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-[#fff8f0] underline-offset-4 transition hover:text-[#e8b8a8] hover:underline"
              >
                Vignora Edge
              </a>
            </p>
          </div>
        </div>
      </footer>

      {/* Scroll to top */}
      <button
        type="button"
        onClick={scrollToTop}
        aria-label="Scroll to top"
        title="Scroll to top"
        className={`fixed bottom-5 right-5 z-50 flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-[#8e1111] text-white shadow-xl transition-all duration-300 hover:-translate-y-1 hover:bg-[#6f0d0d] focus:outline-none focus:ring-2 focus:ring-[#8e1111] focus:ring-offset-2 sm:bottom-8 sm:right-8 ${
          showTopButton
            ? "translate-y-0 opacity-100"
            : "pointer-events-none translate-y-4 opacity-0"
        }`}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-5 w-5"
        >
          <path d="m5 12 7-7 7 7" />
          <path d="M12 19V5" />
        </svg>
      </button>
    </>
  );
}
