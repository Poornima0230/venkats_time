export default function About() {
  return (
    <main className="min-h-screen bg-[#fffaf3] text-[#4f4038]">
      {/* Page banner */}
      <section className="border-b border-[#eadfce] bg-[#f7efe3]">
        <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8 sm:py-10">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9a2525]">
            VENKAT&apos;S TIME
          </p>

          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#5b1717] sm:text-3xl">
            About Us
          </h1>
        </div>
      </section>

      {/* Main content */}
      <section className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
        {/* Section heading */}
        <div className="mb-7 border-b border-[#e9dccb] pb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#a17b42]">
            Our purpose
          </p>

          <h2 className="mt-2 max-w-2xl text-xl font-semibold leading-snug tracking-tight text-[#5b1717] sm:text-2xl">
            Learning through collaboration and opportunity
          </h2>
        </div>

        {/* About text */}
        <div className="max-w-4xl space-y-5 text-[15px] leading-7 text-[#5f5148] sm:text-base sm:leading-8 text-justify">
          <p>
            VENKAT&apos;s TIME has a credit to organize series of expert talks,
            workshops, conferences, seminars, symposiums, quizzes in association
            and collaboration with esteemed organizations, institutes,
            universities and leading industry partners, professional bodies, and
            global thought leaders, thereby enriching the learning experience
            with diverse perspectives and unparalleled networking opportunities.
          </p>

          <p>
            These strategic alliances facilitate access to cutting-edge
            research, emerging technologies, and real-world case studies,
            ensuring that participants are always abreast of current trends and
            future challenges.
          </p>

          <p>
            Furthermore, these collaborative endeavors often culminate in
            certification programs, internship placements, and even direct
            recruitment opportunities, directly enhancing the employability and
            career trajectories of its dedicated learners.
          </p>

          <p>
            This expansive network is meticulously cultivated to foster a
            dynamic ecosystem where ideas are exchanged freely,
            interdisciplinary projects thrive, and participants gain global
            exposure, preparing them not just for local demands but for a
            competitive international landscape.
          </p>

          <p>
            The continuous evolution of these partnerships guarantees that
            VENKAT&apos;s TIME remains a relevant and potent force in shaping the
            intellectual and professional development of countless individuals,
            year after year.
          </p>
        </div>

        {/* Collaboration invitation */}
        <div className="mt-10 max-w-4xl border-l-2 border-[#a17b42] bg-[#f7efe3] px-5 py-6 sm:mt-12 sm:px-7">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#a17b42]">
            Collaborate with us
          </p>

          <p className="mt-2 text-base font-medium leading-7 text-[#5b1717] sm:text-lg">
            VENKAT&apos;S TIME invites academic associations, collaborations and
            industry to create a better world.
          </p>
        </div>
      </section>
    </main>
  );
}
