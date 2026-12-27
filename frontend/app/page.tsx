import Link from "next/link";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";

const problems = [
  [
    "Payment mistrust",
    "Homeowners risk paying before work is done. Contractors risk never being paid.",
  ],
  [
    "Slow manual BOQs",
    "Quantities are worked out by hand from paper drawings, so estimates arrive late and disagree.",
  ],
  [
    "Unchecked credentials",
    "Licences and insurance are checked by phone call, if at all.",
  ],
  [
    "Patchy site reports",
    "Progress lives in chat threads, and poor connectivity loses the evidence.",
  ],
];

const steps = [
  [
    "Upload the design",
    "The homeowner shares the plot details and the ghar naksa through a guided brief.",
  ],
  [
    "Engineer locks the BOQ",
    "A verified engineer prepares the Bill of Quantities. Once approved it cannot be changed.",
  ],
  [
    "Verified contractors bid",
    "Only checked contractors bid on the locked BOQ, so every bid prices the same scope.",
  ],
  [
    "Fund each milestone",
    "The homeowner funds one milestone at a time into an escrow ledger.",
  ],
  [
    "Workers log the site",
    "GPS-tagged photos and notes are recorded offline and sync when the signal returns.",
  ],
  [
    "Engineer approves, funds release",
    "Payment is released only after the engineer approves the evidence.",
  ],
];

const roles = [
  {
    name: "Homeowner",
    tag: "Customer",
    points: [
      "Approve a locked design and BOQ",
      "Pay only for verified milestones",
      "Follow progress with site photos",
    ],
    href: "/register?role=customer",
    cta: "Join as homeowner",
  },
  {
    name: "Engineer",
    tag: "Verified by admin",
    points: [
      "Prepare and lock the BOQ faster",
      "Sign off milestones with site evidence",
      "Build a verified portfolio",
    ],
    href: "/register?role=engineer",
    cta: "Join as engineer",
  },
  {
    name: "Contractor",
    tag: "Verified by admin",
    points: [
      "Bid on locked, comparable BOQs",
      "Manage your own site team",
      "Earn ratings and a proven record",
    ],
    href: "/register?role=contractor",
    cta: "Join as contractor",
  },
  {
    name: "Site worker",
    tag: "Added by contractor",
    points: [
      "Log daily work, photos and location",
      "Works offline as an installable app",
      "Syncs automatically when online",
    ],
    href: "/login",
    cta: "Worker log in",
  },
  {
    name: "Admin",
    tag: "Platform team",
    points: [
      "Review engineer and contractor credentials",
      "Resolve disputes with the audit trail",
      "Suspend or restore accounts",
    ],
    href: "/login",
    cta: "Admin log in",
  },
];

const features = [
  [
    "Locked BOQ",
    "Design-first: the scope and quantities are frozen before work starts, so costs do not drift.",
  ],
  [
    "Milestone escrow",
    "Funds are held in an append-only ledger and released only on engineer approval.",
  ],
  [
    "Credential checks",
    "NEC registration, PAN/VAT, licence and insurance are reviewed before anyone can bid or sign off.",
  ],
  [
    "Offline site logs",
    "An installable app captures photos, GPS and notes without a connection.",
  ],
  [
    "Dual portfolios",
    "Platform-verified work is shown separately from self-reported work.",
  ],
  [
    "Audit trail",
    "Ratings, approvals and account changes are recorded and cannot be edited.",
  ],
];

function Check() {
  return (
    <svg
      viewBox="0 0 20 20"
      className="mt-0.5 h-4 w-4 flex-none text-brand-500"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M16.7 5.3a1 1 0 0 1 0 1.4l-7.5 7.5a1 1 0 0 1-1.4 0L3.3 9.7a1 1 0 1 1 1.4-1.4l3.8 3.8 6.8-6.8a1 1 0 0 1 1.4 0Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function HeroCard() {
  const rows = [
    ["Foundation", "Released", "bg-brand-100 text-brand-700"],
    ["Plinth beam", "Engineer review", "bg-accent-50 text-accent-600"],
    ["First floor slab", "Funded in escrow", "bg-ink-100 text-ink-600"],
    ["Brickwork", "Not funded", "bg-ink-50 text-ink-500"],
  ];
  return (
    <div className="relative mx-auto w-full max-w-md">
      <div
        className="absolute -inset-4 rounded-[2rem] bg-brand-100/60 blur-2xl"
        aria-hidden="true"
      />
      <div className="relative rounded-2xl border border-ink-200 bg-white p-5 shadow-xl shadow-ink-900/5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-ink-500">Project</p>
            <p className="font-semibold text-ink-900">3-storey family home</p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-ink-900 px-2.5 py-1 text-xs font-medium text-white">
            <svg
              viewBox="0 0 20 20"
              className="h-3.5 w-3.5"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M5 9V7a5 5 0 0 1 10 0v2h.5A1.5 1.5 0 0 1 17 10.5v6a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 3 16.5v-6A1.5 1.5 0 0 1 4.5 9H5Zm2 0h6V7a3 3 0 0 0-6 0v2Z" />
            </svg>
            BOQ locked
          </span>
        </div>
        <div className="mt-5 space-y-2.5">
          {rows.map(([name, status, cls]) => (
            <div
              key={name}
              className="flex items-center justify-between rounded-xl border border-ink-200/70 px-3.5 py-3"
            >
              <span className="text-sm font-medium text-ink-800">{name}</span>
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${cls}`}
              >
                {status}
              </span>
            </div>
          ))}
        </div>
        <div className="mt-4 flex items-center gap-3 rounded-xl bg-brand-50 p-3.5">
          <span className="grid h-9 w-9 flex-none place-items-center rounded-lg bg-brand-500 text-white">
            <svg
              viewBox="0 0 20 20"
              className="h-5 w-5"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M10 2a6 6 0 0 0-6 6c0 4.2 6 10 6 10s6-5.8 6-10a6 6 0 0 0-6-6Zm0 8a2 2 0 1 1 0-4 2 2 0 0 1 0 4Z" />
            </svg>
          </span>
          <p className="text-xs leading-snug text-brand-700">
            <b>Site log synced.</b> 6 GPS-tagged photos waiting for engineer
            approval.
          </p>
        </div>
      </div>
      <p className="mt-3 text-center text-xs text-ink-500">
        Illustrative preview of a project view
      </p>
    </div>
  );
}

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        {/* Hero */}
        <section className="blueprint relative overflow-hidden border-b border-ink-200/70 bg-gradient-to-b from-brand-50/60 to-white">
          <div className="mx-auto grid max-w-6xl items-center gap-14 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white px-3 py-1 text-xs font-semibold text-brand-700">
                <span className="h-1.5 w-1.5 rounded-full bg-accent-500" />{" "}
                Built for residential construction in Nepal
              </p>
              <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] tracking-tight text-ink-900 sm:text-5xl lg:text-6xl">
                Build your home with{" "}
                <span className="text-brand-500">proof</span>, not promises.
              </h1>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-600">
                NirmanSutra locks the design and cost before work begins, holds
                your money in milestone escrow, and shows what happened on site
                with photos and location.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/register"
                  className="rounded-xl bg-brand-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-brand-500/25 transition hover:bg-brand-600"
                >
                  Create a free account
                </Link>
                <Link
                  href="/login"
                  className="rounded-xl border border-ink-200 bg-white px-6 py-3 text-sm font-semibold text-ink-800 transition hover:border-ink-500"
                >
                  Log in
                </Link>
              </div>
              <dl className="mt-10 grid max-w-md grid-cols-3 gap-6 border-t border-ink-200 pt-6">
                {[
                  ["5", "role portals"],
                  ["1", "locked BOQ per project"],
                  ["0", "payments before approval"],
                ].map(([n, l]) => (
                  <div key={l}>
                    <dt className="text-2xl font-extrabold text-ink-900">
                      {n}
                    </dt>
                    <dd className="mt-0.5 text-xs leading-snug text-ink-500">
                      {l}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
            <HeroCard />
          </div>
        </section>

        {/* Problem */}
        <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-widest text-accent-500">
              The problem
            </p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Everyone sees only part of the project
            </h2>
            <p className="mt-4 text-ink-600">
              Homeowners, engineers, contractors and workers coordinate through
              paper drawings, phone calls and messaging apps. Errors and
              disputes surface late.
            </p>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {problems.map(([t, d], i) => (
              <div
                key={t}
                className="rounded-2xl border border-ink-200 bg-ink-50 p-6"
              >
                <span className="text-sm font-bold text-accent-500">
                  0{i + 1}
                </span>
                <h3 className="mt-3 font-bold text-ink-900">{t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-600">{d}</p>
              </div>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section
          id="how-it-works"
          className="scroll-mt-20 bg-ink-900 text-white"
        >
          <div className="blueprint-dark">
            <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
              <p className="text-sm font-semibold uppercase tracking-widest text-brand-400">
                How it works
              </p>
              <h2 className="mt-3 max-w-2xl text-3xl font-extrabold tracking-tight sm:text-4xl">
                From drawing to handover in six steps
              </h2>
              <ol className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                {steps.map(([t, d], i) => (
                  <li key={t} className="flex gap-4">
                    <span className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-brand-500 text-sm font-bold">
                      {i + 1}
                    </span>
                    <div>
                      <h3 className="font-bold">{t}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-ink-200/75">
                        {d}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* Roles */}
        <section
          id="roles"
          className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6"
        >
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-widest text-brand-600">
              One platform, five portals
            </p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Every role gets exactly what it needs
            </h2>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-6">
            {roles.map((r, i) => (
              <article
                key={r.name}
                className={`${i < 3 ? "lg:col-span-2" : "lg:col-span-3"} flex flex-col rounded-2xl border border-ink-200 bg-white p-6 transition hover:border-brand-400 hover:shadow-lg hover:shadow-brand-500/5`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-bold">{r.name}</h3>
                  <span className="rounded-full bg-ink-100 px-2.5 py-1 text-[11px] font-semibold text-ink-600">
                    {r.tag}
                  </span>
                </div>
                <ul className="mt-4 flex-1 space-y-2.5 text-sm text-ink-600">
                  {r.points.map((p) => (
                    <li key={p} className="flex gap-2.5">
                      <Check />
                      {p}
                    </li>
                  ))}
                </ul>
                <Link
                  href={r.href}
                  className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700"
                >
                  {r.cta} <span aria-hidden="true">→</span>
                </Link>
              </article>
            ))}
          </div>
        </section>

        {/* Features */}
        <section
          id="features"
          className="scroll-mt-20 border-y border-ink-200/70 bg-ink-50"
        >
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-widest text-brand-600">
                Features
              </p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Trust built into the workflow
              </h2>
            </div>
            <div className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
              {features.map(([t, d]) => (
                <div key={t} className="border-l-2 border-brand-500 pl-5">
                  <h3 className="font-bold">{t}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-600">
                    {d}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Why */}
        <section
          id="why"
          className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-6"
        >
          <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-accent-500">
                Why NirmanSutra
              </p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Wallets move money. Project tools ignore Nepal.
              </h2>
              <p className="mt-4 leading-relaxed text-ink-600">
                eSewa and Khalti only move money. Global construction software
                does not cover a Nepali homeowner’s workflow. NirmanSutra joins
                verified credentials, a locked scope, escrow and offline site
                evidence in one role-based platform.
              </p>
            </div>
            <ul className="space-y-3">
              {[
                "Funds released only after verified engineer approval",
                "NEC registration, PAN/VAT, licence and insurance reviewed",
                "Offline logging for sites with poor connectivity",
                "Verified work separated from self-reported work",
              ].map((t) => (
                <li
                  key={t}
                  className="flex gap-3 rounded-xl border border-ink-200 bg-white p-4 text-sm font-medium text-ink-800"
                >
                  <Check />
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* CTA */}
        <section className="px-4 pb-20 sm:px-6">
          <div className="blueprint-dark mx-auto max-w-6xl overflow-hidden rounded-3xl bg-gradient-to-br from-brand-700 to-ink-900 px-6 py-14 text-center text-white sm:px-12">
            <h2 className="mx-auto max-w-2xl text-3xl font-extrabold tracking-tight sm:text-4xl">
              Ready to build with a clear record?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-ink-200/80">
              Create your account in a minute. Engineers and contractors are
              verified before they can bid or sign off.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                href="/register"
                className="rounded-xl bg-white px-6 py-3 text-sm font-semibold text-ink-900 transition hover:bg-brand-50"
              >
                Create an account
              </Link>
              <Link
                href="/login"
                className="rounded-xl border border-white/30 px-6 py-3 text-sm font-semibold transition hover:bg-white/10"
              >
                Log in
              </Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
