"use client";

import Image from "next/image";
import logo from "../../public/venkatLogo.jpg";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, Suspense } from "react";

const eventLinks = [
  { href: "/events/upcomingEvents", label: "Upcoming Events" },
  { href: "/events/completedEvents", label: "Completed Events" },
];

const publicationLinks = [
  {
    href: "/publications/upcomingPublications",
    label: "Upcoming Publications",
  },
  {
    href: "/publications/releasedPublications",
    label: "Released Publications",
  },
];

const simpleLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
];

const linkStyle =
  "inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium text-[#604c43] transition-colors hover:bg-[#f5ead6] hover:text-[#8b1717] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a57938]";

const dropdownLinkStyle =
  "block rounded-lg px-4 py-3 text-sm text-[#604c43] transition-colors hover:bg-[#f5ead6] hover:text-[#8b1717]";

function HeaderContent() {
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);

  const [menuOpen, setMenuOpen] = useState(false);
  const [eventsOpen, setEventsOpen] = useState(false);
  const [publicationsOpen, setPublicationsOpen] = useState(false);
  const [mobileEventsOpen, setMobileEventsOpen] = useState(false);
  const [mobilePublicationsOpen, setMobilePublicationsOpen] = useState(false);

  const eventsActive = pathname.startsWith("/events");
  const publicationsActive = pathname.startsWith("/publications");

  const closeMenus = () => {
    setMenuOpen(false);
    setEventsOpen(false);
    setPublicationsOpen(false);
    setMobileEventsOpen(false);
    setMobilePublicationsOpen(false);
  };

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        headerRef.current &&
        event.target instanceof Node &&
        !headerRef.current.contains(event.target)
      ) {
        setEventsOpen(false);
        setPublicationsOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setEventsOpen(false);
        setPublicationsOpen(false);
        setMenuOpen(false);
        setMobileEventsOpen(false);
        setMobilePublicationsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-50 border-b border-[#ead9b9] bg-[#fffaf3] shadow-[0_3px_14px_rgba(139,23,23,0.06)]"
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
        <Link
          href="/"
          onClick={closeMenus}
          className="flex min-w-0 items-center gap-3 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#a57938]"
        >
          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border border-[#d7b76a] bg-[#fff1cc]">
            <Image
              src={logo}
              alt="Venkat’s Time logo"
              fill
              sizes="48px"
              className="object-contain"
              priority
            />
          </div>

          <div className="min-w-0">
            <p className="whitespace-nowrap font-serif text-[1.35rem] font-bold leading-none tracking-tight text-[#8b1717] sm:text-3xl">
              Venkat’s Time
            </p>
            <p className="mt-1.5 text-[9px] font-medium uppercase tracking-[0.13em] text-[#9a773e] sm:text-[10px] sm:tracking-[0.18em]">
              An Academy of Excellence
            </p>
          </div>
        </Link>

        {/* Desktop navigation */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-1 lg:flex"
        >
          {simpleLinks.map((link) => {
            const active = pathname === link.href;

            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`${linkStyle} ${
                  active ? "bg-[#f5ead6] text-[#8b1717]" : ""
                }`}
              >
                {link.label}
              </Link>
            );
          })}

          {/* Events dropdown */}
          <div className="relative">
            <button
              type="button"
              aria-expanded={eventsOpen}
              aria-haspopup="true"
              aria-controls="desktop-events-menu"
              onClick={() => {
                setEventsOpen((open) => !open);
                setPublicationsOpen(false);
              }}
              className={`${linkStyle} ${
                eventsActive ? "bg-[#f5ead6] text-[#8b1717]" : ""
              }`}
            >
              Events
              <span
                aria-hidden="true"
                className={`text-[10px] transition-transform duration-200 ${
                  eventsOpen ? "rotate-180" : ""
                }`}
              >
                ▼
              </span>
            </button>

            {eventsOpen && (
              <div
                id="desktop-events-menu"
                className="absolute left-0 top-full z-50 mt-2 w-56 rounded-xl border border-[#ead9b9] bg-[#fffaf3] p-2 shadow-lg"
              >
                {eventLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={closeMenus}
                    className={dropdownLinkStyle}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Publications dropdown */}
          <div className="relative">
            <button
              type="button"
              aria-expanded={publicationsOpen}
              aria-haspopup="true"
              aria-controls="desktop-publications-menu"
              onClick={() => {
                setPublicationsOpen((open) => !open);
                setEventsOpen(false);
              }}
              className={`${linkStyle} ${
                publicationsActive ? "bg-[#f5ead6] text-[#8b1717]" : ""
              }`}
            >
              Publications
              <span
                aria-hidden="true"
                className={`text-[10px] transition-transform duration-200 ${
                  publicationsOpen ? "rotate-180" : ""
                }`}
              >
                ▼
              </span>
            </button>

            {publicationsOpen && (
              <div
                id="desktop-publications-menu"
                className="absolute right-0 top-full z-50 mt-2 w-60 rounded-xl border border-[#ead9b9] bg-[#fffaf3] p-2 shadow-lg"
              >
                {publicationLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={closeMenus}
                    className={dropdownLinkStyle}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </nav>

        {/* Mobile menu button */}
        <button
          type="button"
          aria-label={
            menuOpen ? "Close navigation menu" : "Open navigation menu"
          }
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMenuOpen((open) => !open)}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#8b1717] transition-colors hover:bg-[#f5ead6] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#a57938] lg:hidden"
        >
          <span className="sr-only">
            {menuOpen ? "Close menu" : "Open menu"}
          </span>

          <span className="flex w-6 flex-col gap-[5px]" aria-hidden="true">
            <span
              className={`h-[2px] w-6 rounded-full bg-current transition-transform duration-200 ${
                menuOpen ? "translate-y-[7px] rotate-45" : ""
              }`}
            />
            <span
              className={`h-[2px] rounded-full bg-current transition-opacity duration-200 ${
                menuOpen ? "w-0 opacity-0" : "w-4 opacity-100"
              }`}
            />
            <span
              className={`h-[2px] w-6 rounded-full bg-current transition-transform duration-200 ${
                menuOpen ? "-translate-y-[7px] -rotate-45" : ""
              }`}
            />
          </span>
        </button>
      </div>

      {/* Mobile navigation */}
      {menuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="border-t border-[#ead9b9] bg-[#fffaf3] px-5 py-3 lg:hidden"
          // className="relative z-[60] border-t border-[#ead9b9] bg-yellow-200 px-5 py-3 lg:hidden"
        >
          <div className="mx-auto flex max-w-7xl flex-col">
            {simpleLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={closeMenus}
                aria-current={pathname === link.href ? "page" : undefined}
                className={`border-b border-[#f0e5d3] py-3.5 text-[15px] font-medium last:border-0 ${
                  pathname === link.href
                    ? "text-[#8b1717]"
                    : "text-[#604c43] hover:text-[#8b1717]"
                }`}
              >
                {link.label}
              </Link>
            ))}

            {/* Mobile Events */}
            <button
              type="button"
              aria-expanded={mobileEventsOpen}
              onClick={() => {
                setMobileEventsOpen((open) => !open);
                setMobilePublicationsOpen(false);
              }}
              className="flex items-center justify-between border-b border-[#f0e5d3] py-3.5 text-left text-[15px] font-medium text-[#604c43] hover:text-[#8b1717]"
            >
              Events
              <span
                aria-hidden="true"
                className={`text-[10px] transition-transform duration-200 ${
                  mobileEventsOpen ? "rotate-180" : ""
                }`}
              >
                ▼
              </span>
            </button>

            {mobileEventsOpen && (
              <div className="border-b border-[#f0e5d3] py-2 pl-4">
                {eventLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={closeMenus}
                    className="block py-3 text-sm text-[#765f50] hover:text-[#8b1717]"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            )}

            {/* Mobile Publications */}
            <button
              type="button"
              aria-expanded={mobilePublicationsOpen}
              onClick={() => {
                setMobilePublicationsOpen((open) => !open);
                setMobileEventsOpen(false);
              }}
              className="flex items-center justify-between py-3.5 text-left text-[15px] font-medium text-[#604c43] hover:text-[#8b1717]"
            >
              Publications
              <span
                aria-hidden="true"
                className={`text-[10px] transition-transform duration-200 ${
                  mobilePublicationsOpen ? "rotate-180" : ""
                }`}
              >
                ▼
              </span>
            </button>

            {mobilePublicationsOpen && (
              <div className="border-t border-[#f0e5d3] py-2 pl-4">
                {publicationLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={closeMenus}
                    className="block py-3 text-sm text-[#765f50] hover:text-[#8b1717]"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}

export default function Header() {
  return (
    // <Suspense fallback={<header className="min-h-16" />}>
    <HeaderContent />
    // </Suspense>
  );
}
