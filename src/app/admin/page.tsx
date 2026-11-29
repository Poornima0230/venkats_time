import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-auth";

import EventForm from "./EventForm";
import EventsList from "./EventsList";
import PublicationForm from "./publications/PublicationForm";
import PublicationsList from "./publications/PublicationsList";

export const instant = false;

export default async function AdminDashboardPage() {
  const session = await getAdminSession();

  if (!session) {
    redirect("/admin/login");
  }

  return (
    <main className="min-h-screen bg-[#f8f5ef] text-[#4f4038]">
      {/* Top bar */}
      <header className="sticky top-0 z-30 border-b border-[#e9dfd1] bg-[#fffdf9]/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#6d2727] font-serif text-lg font-bold text-[#fffaf3] shadow-sm">
              VT
            </div>

            <div className="min-w-0">
              <p className="truncate text-[10px] font-bold uppercase tracking-[0.2em] text-[#9a773e]">
                VENKAT&apos;S TIME
              </p>
              <h1 className="truncate text-base font-semibold text-[#5b1717] sm:text-lg">
                Content workspace
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <div className="hidden text-right md:block">
              <p className="text-[11px] text-[#9a773e]">Signed in as</p>
              <p className="mt-0.5 max-w-52 truncate text-sm font-medium text-[#5b1717]">
                {session.email}
              </p>
            </div>

            <form action="/api/admin/logout" method="POST">
              <button
                type="submit"
                className="rounded-xl border border-[#dfcdb8] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#6d2727] transition hover:border-[#6d2727] hover:bg-[#f7efe3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#a57938]"
              >
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1600px] gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-8 lg:px-8">
        {/* Sidebar */}
        <aside className="lg:sticky lg:top-[89px] lg:h-[calc(100vh-113px)]">
          <div className="rounded-3xl border border-[#e9dfd1] bg-[#fffdf9] p-4 shadow-[0_8px_28px_rgba(70,35,20,0.04)]">
            <p className="px-3 pb-3 pt-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#a1845c]">
              Workspace menu
            </p>

            <nav className="grid grid-cols-2 gap-2 lg:grid-cols-1">
              <a
                href="#overview"
                className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-[#765f50] transition hover:bg-[#f7efe3] hover:text-[#6d2727]"
              >
                <span className="text-base text-[#a1845c]">⌂</span>
                Overview
              </a>

              <a
                href="#events"
                className="flex items-center gap-3 rounded-xl bg-[#f7efe3] px-3 py-3 text-sm font-semibold text-[#6d2727] transition hover:bg-[#f0e4d2]"
              >
                <span className="text-base">✦</span>
                Events
              </a>

              <a
                href="#publications"
                className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-[#765f50] transition hover:bg-[#f7efe3] hover:text-[#6d2727]"
              >
                <span className="text-base text-[#a1845c]">▤</span>
                Publications
              </a>
            </nav>

            <div className="my-5 hidden border-t border-[#eee4d7] lg:block" />

            <div className="hidden rounded-2xl bg-[#f8f0e2] p-4 lg:block">
              <p className="text-xs font-semibold text-[#6d2727]">
                Keep your website current
              </p>
              <p className="mt-2 text-xs leading-5 text-[#806e60]">
                Add new content or update existing details whenever your academy
                has something to share.
              </p>
            </div>
          </div>
        </aside>

        {/* Main workspace */}
        <div className="min-w-0">
          {/* Overview */}
          <section
            id="overview"
            className="scroll-mt-24 overflow-hidden rounded-3xl border border-[#e9dfd1] bg-[#f4e9d6]"
          >
            <div className="relative isolate px-6 py-7 sm:px-9 sm:py-9">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-12 -top-20 -z-10 h-64 w-64 rounded-full border-[30px] border-[#e6d5b8]/70"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-2 -top-8 -z-10 h-40 w-40 rounded-full border border-[#c9a66b]/50"
              />

              <div className="relative max-w-3xl">
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#9a2525]">
                  Admin workspace
                </p>

                <h2 className="mt-3 font-serif text-3xl font-semibold leading-tight tracking-tight text-[#5b1717] sm:text-4xl">
                  Your content,
                  <br className="sm:hidden" /> thoughtfully organized.
                </h2>

                <p className="mt-4 max-w-2xl text-sm leading-7 text-[#6b5b50] sm:text-base">
                  Manage events and publications in separate workspaces. Open
                  only the form or list you need, and keep the rest of your
                  workspace clear.
                </p>
              </div>

              <div className="relative mt-7 grid gap-3 sm:grid-cols-2">
                <a
                  href="#events"
                  className="group flex items-center justify-between gap-4 rounded-2xl border border-[#e5d3b3] bg-[#fffaf2]/80 p-4 transition hover:border-[#c9a66b] hover:bg-white"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f0e2ca] text-lg text-[#6d2727]">
                      ✦
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[#5b1717]">
                        Events
                      </p>
                      <p className="mt-1 text-xs text-[#806e60]">
                        Create and manage event listings
                      </p>
                    </div>
                  </div>
                  <span className="text-lg text-[#9a773e] transition-transform group-hover:translate-x-1">
                    →
                  </span>
                </a>

                <a
                  href="#publications"
                  className="group flex items-center justify-between gap-4 rounded-2xl border border-[#e5d3b3] bg-[#fffaf2]/80 p-4 transition hover:border-[#c9a66b] hover:bg-white"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f0e2ca] text-lg text-[#6d2727]">
                      ▤
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[#5b1717]">
                        Publications
                      </p>
                      <p className="mt-1 text-xs text-[#806e60]">
                        Manage books and publication details
                      </p>
                    </div>
                  </div>
                  <span className="text-lg text-[#9a773e] transition-transform group-hover:translate-x-1">
                    →
                  </span>
                </a>
              </div>
            </div>
          </section>

          {/* Events workspace */}
          <section id="events" className="mt-8 scroll-mt-24 sm:mt-10">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#9a773e]">
                  Workspace 01
                </p>
                <h2 className="mt-2 font-serif text-2xl font-semibold text-[#5b1717] sm:text-3xl">
                  Events
                </h2>
                <p className="mt-2 max-w-xl text-sm leading-6 text-[#806e60]">
                  Create event announcements and maintain your existing
                  listings.
                </p>
              </div>

              <span className="rounded-full border border-[#e3d4c1] bg-white px-3 py-1.5 text-xs font-medium text-[#806e60]">
                Event workspace
              </span>
            </div>

            <div className="space-y-4">
              <details className="group overflow-hidden rounded-2xl border border-[#e9dfd1] bg-white shadow-[0_5px_20px_rgba(70,35,20,0.03)]">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-5 transition hover:bg-[#fffaf3] sm:px-6">
                  <div className="flex min-w-0 items-center gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#f7efe3] text-lg text-[#6d2727]">
                      +
                    </span>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#a1845c]">
                        Add content
                      </p>
                      <h3 className="mt-1 text-base font-semibold text-[#5b1717]">
                        Create an event
                      </h3>
                      <p className="mt-1 text-xs leading-5 text-[#806e60]">
                        Add event details, poster, and brochure.
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 text-xl text-[#9a773e] transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>

                <div className="border-t border-[#eee4d7] bg-[#fffdf9] p-5 sm:p-6">
                  <EventForm />
                </div>
              </details>

              <details className="group overflow-hidden rounded-2xl border border-[#e9dfd1] bg-white shadow-[0_5px_20px_rgba(70,35,20,0.03)]">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-5 transition hover:bg-[#fffaf3] sm:px-6">
                  <div className="flex min-w-0 items-center gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#f7efe3] text-lg text-[#6d2727]">
                      ≡
                    </span>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#a1845c]">
                        Your content
                      </p>
                      <h3 className="mt-1 text-base font-semibold text-[#5b1717]">
                        Manage events
                      </h3>
                      <p className="mt-1 text-xs leading-5 text-[#806e60]">
                        Review, edit, or update existing events.
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 text-xl text-[#9a773e] transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>

                <div className="border-t border-[#eee4d7] bg-[#fffdf9] p-5 sm:p-6">
                  <EventsList />
                </div>
              </details>
            </div>
          </section>

          {/* Publications workspace */}
          <section
            id="publications"
            className="mt-10 scroll-mt-24 border-t border-[#e5d9c9] pt-8 sm:mt-12 sm:pt-10"
          >
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#9a773e]">
                  Workspace 02
                </p>
                <h2 className="mt-2 font-serif text-2xl font-semibold text-[#5b1717] sm:text-3xl">
                  Publications
                </h2>
                <p className="mt-2 max-w-xl text-sm leading-6 text-[#806e60]">
                  Organize upcoming and released publications, including their
                  cover images and documents.
                </p>
              </div>

              <span className="rounded-full border border-[#e3d4c1] bg-white px-3 py-1.5 text-xs font-medium text-[#806e60]">
                Publication workspace
              </span>
            </div>

            <div className="space-y-4">
              <details className="group overflow-hidden rounded-2xl border border-[#e9dfd1] bg-white shadow-[0_5px_20px_rgba(70,35,20,0.03)]">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-5 transition hover:bg-[#fffaf3] sm:px-6">
                  <div className="flex min-w-0 items-center gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#f7efe3] text-lg text-[#6d2727]">
                      +
                    </span>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#a1845c]">
                        Add content
                      </p>
                      <h3 className="mt-1 text-base font-semibold text-[#5b1717]">
                        Create a publication
                      </h3>
                      <p className="mt-1 text-xs leading-5 text-[#806e60]">
                        Add publication details, cover images, and documents.
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 text-xl text-[#9a773e] transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>

                <div className="border-t border-[#eee4d7] bg-[#fffdf9] p-5 sm:p-6">
                  <PublicationForm />
                </div>
              </details>

              <details className="group overflow-hidden rounded-2xl border border-[#e9dfd1] bg-white shadow-[0_5px_20px_rgba(70,35,20,0.03)]">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-5 transition hover:bg-[#fffaf3] sm:px-6">
                  <div className="flex min-w-0 items-center gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#f7efe3] text-lg text-[#6d2727]">
                      ≡
                    </span>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#a1845c]">
                        Your content
                      </p>
                      <h3 className="mt-1 text-base font-semibold text-[#5b1717]">
                        Manage publications
                      </h3>
                      <p className="mt-1 text-xs leading-5 text-[#806e60]">
                        Review and update existing publication details.
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 text-xl text-[#9a773e] transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>

                <div className="border-t border-[#eee4d7] bg-[#fffdf9] p-5 sm:p-6">
                  <PublicationsList />
                </div>
              </details>
            </div>
          </section>

          <footer className="mt-12 border-t border-[#e5d9c9] py-6 text-center">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a1845c]">
              VENKAT&apos;S TIME
            </p>
            <p className="mt-1 text-xs text-[#9a8877]">Content workspace</p>
          </footer>
        </div>
      </div>
    </main>
  );
}
