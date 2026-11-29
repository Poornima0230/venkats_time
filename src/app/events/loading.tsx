export default function EventsLoading() {
  return (
    <main className="min-h-screen animate-pulse bg-[#fffaf3] pb-16">
      {/* Page intro skeleton */}
      <section className="border-b border-[#ead9b9] bg-[#f7ecd8]">
        <div className="mx-auto max-w-7xl px-5 py-9 sm:px-8 sm:py-12">
          <div className="h-3 w-52 rounded-full bg-[#d7b76a]/50" />

          <div className="mt-6 h-10 max-w-2xl rounded-lg bg-[#8b1717]/10 sm:h-12" />

          <div className="mt-5 h-4 max-w-xl rounded-full bg-[#9a773e]/20" />
          <div className="mt-2 h-4 max-w-md rounded-full bg-[#9a773e]/20" />

          <div className="mt-8 flex items-center gap-4">
            <div className="h-9 w-36 rounded-full bg-[#d7b76a]/30" />
            <div className="h-4 w-20 rounded-full bg-[#9a773e]/20" />
          </div>
        </div>
      </section>

      {/* Event card skeletons */}
      <section className="mx-auto max-w-7xl px-5 pt-10 sm:px-8 sm:pt-14">
        <div className="grid items-stretch gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <article
              key={index}
              className="overflow-hidden rounded-2xl border border-[#ead9b9] bg-white shadow-[0_5px_24px_rgba(96,76,67,0.06)]"
            >
              {/* Poster placeholder */}
              <div className="aspect-[4/3] bg-gradient-to-br from-[#f7ecd8] via-[#f0e5d3] to-[#ead9b9]" />

              <div className="p-5 sm:p-6">
                <div className="h-3 w-32 rounded-full bg-[#d7b76a]/40" />

                <div className="mt-4 h-7 w-4/5 rounded-md bg-[#8b1717]/10" />

                <div className="mt-4 space-y-2">
                  <div className="h-3 w-full rounded-full bg-[#9a773e]/15" />
                  <div className="h-3 w-11/12 rounded-full bg-[#9a773e]/15" />
                  <div className="h-3 w-2/3 rounded-full bg-[#9a773e]/15" />
                </div>

                <div className="mt-6 border-t border-[#f0e5d3] pt-5">
                  <div className="h-3 w-20 rounded-full bg-[#d7b76a]/30" />
                  <div className="mt-3 h-4 w-36 rounded-full bg-[#9a773e]/15" />

                  <div className="mt-5 h-3 w-28 rounded-full bg-[#d7b76a]/30" />
                  <div className="mt-3 h-4 w-44 rounded-full bg-[#9a773e]/15" />
                </div>

                <div className="mt-6 h-11 rounded-full border border-[#d7b76a]/50 bg-[#f7ecd8]/40" />
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
